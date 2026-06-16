const fs = require('fs');
const pdfParse = require('pdf-parse');
const aiHelper = require('../utils/aiHelper');

// @desc    Generate professional resume summary
// @route   POST /api/ai/summary
// @access  Private
const generateSummary = async (req, res) => {
  try {
    const { title, skills, experienceYears } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Job title is required to generate a summary' });
    }

    const summary = await aiHelper.generateSummary(title, skills || '', experienceYears || 0);
    return res.json({ success: true, summary });
  } catch (error) {
    console.error(`AI Summary Controller Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error generating summary' });
  }
};

// @desc    Enhance job experience bullet points
// @route   POST /api/ai/enhance
// @access  Private
const enhanceExperience = async (req, res) => {
  try {
    const { description, position } = req.body;

    if (!description) {
      return res.status(400).json({ success: false, message: 'Description is required to enhance experience' });
    }

    const enhanced = await aiHelper.enhanceExperience(description, position || '');
    return res.json({ success: true, enhanced });
  } catch (error) {
    console.error(`AI Enhance Controller Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error enhancing experience' });
  }
};

// @desc    Parse resume from text or uploaded PDF file
// @route   POST /api/ai/parse
// @access  Private
const parseResume = async (req, res) => {
  try {
    let rawText = '';

    // If text paste is used
    if (req.body.rawText) {
      rawText = req.body.rawText;
    } 
    // If file upload is used (PDF)
    else if (req.file) {
      const fileBuffer = fs.readFileSync(req.file.path);
      
      if (req.file.mimetype === 'application/pdf') {
        const parsedPdf = await pdfParse(fileBuffer);
        rawText = parsedPdf.text;
      } else if (req.file.mimetype === 'text/plain') {
        rawText = fileBuffer.toString('utf-8');
      } else {
        // Delete uploaded temp file
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ success: false, message: 'Unsupported file type. Please upload a PDF or TXT file.' });
      }

      // Delete uploaded temp file
      fs.unlinkSync(req.file.path);
    } 
    
    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'No resume text or file provided' });
    }

    // Call parser service
    const structuredResume = await aiHelper.parseResumeText(rawText);

    return res.json({ success: true, resumeData: structuredResume });
  } catch (error) {
    console.error(`AI Parser Controller Error: ${error.message}`);
    // Cleanup file in case of error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(500).json({ success: false, message: 'Server error parsing resume data' });
  }
};

module.exports = {
  generateSummary,
  enhanceExperience,
  parseResume
};
