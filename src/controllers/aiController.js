import fs from 'fs';
import pdfParse from 'pdf-parse';
import { generateSummary as aiGenerateSummary, enhanceExperience as aiEnhanceExperience, parseResumeText as aiParseResumeText } from '../utils/aiHelper.js';

// @desc    Generate professional resume summary
// @route   POST /api/ai/summary
// @access  Private
const generateSummary = async (req, res) => {
  try {
    const { title, skills, experienceYears } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Job title is required to generate a summary' });
    }

    const summary = await aiGenerateSummary(title, skills || '', experienceYears || 0);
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

    const enhanced = await aiEnhanceExperience(description, position || '');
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

    if (req.body.rawText) {
      rawText = req.body.rawText;
    } else if (req.file) {
      const fileBuffer = fs.readFileSync(req.file.path);
      
      if (req.file.mimetype === 'application/pdf') {
        const parsedPdf = await pdfParse(fileBuffer);
        rawText = parsedPdf.text;
      } else if (req.file.mimetype === 'text/plain') {
        rawText = fileBuffer.toString('utf-8');
      } else {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ success: false, message: 'Unsupported file type. Please upload a PDF or TXT file.' });
      }

      fs.unlinkSync(req.file.path);
    } 
    
    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'No resume text or file provided' });
    }

    const structuredResume = await aiParseResumeText(rawText);

    return res.json({ success: true, resumeData: structuredResume });
  } catch (error) {
    console.error(`AI Parser Controller Error: ${error.message}`);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(500).json({ success: false, message: 'Server error parsing resume data' });
  }
};

export {
  generateSummary,
  enhanceExperience,
  parseResume,
};