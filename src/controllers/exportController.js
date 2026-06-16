const puppeteer = require('puppeteer');
const Resume = require('../models/Resume');
const { getHTMLTemplate, getATSTextFormat } = require('../utils/pdfTemplates');

// @desc    View public HTML resume (used for share link & Puppeteer source)
// @route   GET /api/export/:id/view
// @access  Public
const viewHTMLResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).send('<h1>Resume Not Found</h1>');
    }

    const html = getHTMLTemplate(resume, resume.templateId);
    res.setHeader('Content-Type', 'text/html');
    return res.send(html);
  } catch (error) {
    console.error(`View HTML Resume Error: ${error.message}`);
    return res.status(500).send('<h1>Server error loading resume preview</h1>');
  }
};

// @desc    Export resume as PDF using Puppeteer
// @route   GET /api/export/:id/pdf
// @access  Private (Owner only)
const exportPDFResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Verify ownership
    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to export this resume' });
    }

    const htmlContent = getHTMLTemplate(resume, resume.templateId);

    let pdfBuffer;
    try {
      console.log('Launching Puppeteer for PDF export...');
      const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      const page = await browser.newPage();
      
      // Set page content directly
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
      
      // Compile PDF
      pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '0.4in',
          bottom: '0.4in',
          left: '0.4in',
          right: '0.4in'
        }
      });
      
      await browser.close();
      console.log('PDF Compiled successfully via Puppeteer.');
    } catch (puppeteerError) {
      console.error('Puppeteer generation failed, fallback printing to HTML:', puppeteerError.message);
      // Fallback: If Puppeteer isn't available, we can send back a printable HTML instruction page
      return res.status(500).json({ 
        success: false, 
        message: 'PDF compiler failed. You can use the share link and Print to PDF in your browser.', 
        error: puppeteerError.message 
      });
    }

    // Set headers for file download
    const filename = `${resume.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_resume.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(pdfBuffer);
  } catch (error) {
    console.error(`Export PDF Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error generating PDF resume' });
  }
};

// @desc    Get plain-text ATS-friendly version of the resume
// @route   GET /api/export/:id/ats
// @access  Private (Owner only)
const exportATSResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Verify ownership
    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this ATS text' });
    }

    const atsText = getATSTextFormat(resume);
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="${resume.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_ats.txt"`);
    return res.send(atsText);
  } catch (error) {
    console.error(`Export ATS Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error generating ATS plain text' });
  }
};

module.exports = {
  viewHTMLResume,
  exportPDFResume,
  exportATSResume
};
