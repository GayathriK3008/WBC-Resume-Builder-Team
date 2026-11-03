import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { createWorker } from 'tesseract.js';
import { generateSummary as aiGenerateSummary, enhanceExperience as aiEnhanceExperience, parseResumeText as aiParseResumeText } from '../utils/aiHelper.js';

// Helper: Extract text from an image using Tesseract OCR
const extractTextFromImage = async (imagePath) => {
  try {
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(imagePath);
    await worker.terminate();
    return text;
  } catch (err) {
    console.error('OCR extraction error:', err.message);
    return '';
  }
};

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

// @desc    Parse resume from text or uploaded file (PDF, DOCX, TXT, Images)
// @route   POST /api/ai/parse
// @access  Private
const parseResume = async (req, res) => {
  let filePath = null;

  console.log('[parseResume] ✅ Request received:');
  console.log('[parseResume]   - body.rawText present:', !!req.body.rawText);
  console.log('[parseResume]   - file present:', !!req.file);
  
  if (req.file) {
    console.log('[parseResume]   - file.name:', req.file.originalname);
    console.log('[parseResume]   - file.mimetype:', req.file.mimetype);
    console.log('[parseResume]   - file.size:', req.file.size, 'bytes');
    console.log('[parseResume]   - file.path:', req.file.path);
  }
  
  try {
    let rawText = '';

    if (req.body.rawText) {
      rawText = req.body.rawText;
      console.log('[parseResume]   - rawText length:', rawText.length);
    } else if (req.file) {
      filePath = req.file.path;
      const fileBuffer = fs.readFileSync(filePath);
      const mime = req.file.mimetype;
      const ext = path.extname(req.file.originalname).toLowerCase();

      console.log('[parseResume]   - recognized mime:', mime);
      console.log('[parseResume]   - recognized ext:', ext);

      if (mime === 'application/pdf' || ext === '.pdf') {
        const parsedPdf = await pdfParse(fileBuffer);
        rawText = parsedPdf.text;
      } else if (mime === 'text/plain' || ext === '.txt') {
        rawText = fileBuffer.toString('utf-8');
      } else if (mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || ext === '.docx') {
        const result = await mammoth.extractRawText({ buffer: fileBuffer });
        rawText = result.value;
      } else if (mime === 'application/msword' || ext === '.doc') {
        try {
          const result = await mammoth.extractRawText({ buffer: fileBuffer });
          rawText = result.value;
        } catch (docErr) {
          rawText = fileBuffer.toString('utf-8').replace(/[^\x20-\x7E\n]/g, ' ');
        }
      } else if (mime.startsWith('image/') || ['.png', '.jpg', '.jpeg'].includes(ext)) {
        rawText = await extractTextFromImage(filePath);
      } else {
        fs.unlinkSync(filePath);
        filePath = null;
        return res.status(400).json({ success: false, message: 'Unsupported file type. Please upload PDF, DOC, DOCX, TXT, PNG, or JPG.' });
      }

      // Clean up uploaded file
      fs.unlinkSync(filePath);
      filePath = null;
    } 
    
    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'No resume text or file provided' });
    }

    const structuredResume = await aiParseResumeText(rawText);

    return res.json({ success: true, resumeData: structuredResume });
  } catch (error) {
    console.error(`AI Parser Controller Error: ${error.message}`);
    if (filePath && fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch (e) {}
    }
    return res.status(500).json({ success: false, message: 'Server error parsing resume data' });
  }
};

// @desc    Parse multiple uploaded resume files (PDF, DOCX, Images) in a single request
//          Extracts text from each file, combines them, and sends to AI for unified parsing
// @route   POST /api/ai/parse-multiple
// @access  Private
const parseMultipleResumes = async (req, res) => {
  const filePaths = [];
  
  console.log(`[parseMultipleResumes] ✅ Request received with ${req.files?.length || 0} files`);
  
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files provided. Please upload at least one resume file.' });
    }

    let allTexts = [];

    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      filePaths.push(file.path);
      const fileBuffer = fs.readFileSync(file.path);
      const mime = file.mimetype;
      const ext = path.extname(file.originalname).toLowerCase();
      let extractedText = '';

      console.log(`[parseMultipleResumes] Processing file ${i + 1}/${req.files.length}: ${file.originalname} (${mime})`);

      if (mime === 'application/pdf' || ext === '.pdf') {
        const parsedPdf = await pdfParse(fileBuffer);
        extractedText = parsedPdf.text;
      } else if (mime === 'text/plain' || ext === '.txt') {
        extractedText = fileBuffer.toString('utf-8');
      } else if (mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || ext === '.docx') {
        const result = await mammoth.extractRawText({ buffer: fileBuffer });
        extractedText = result.value;
      } else if (mime === 'application/msword' || ext === '.doc') {
        try {
          const result = await mammoth.extractRawText({ buffer: fileBuffer });
          extractedText = result.value;
        } catch (docErr) {
          extractedText = fileBuffer.toString('utf-8').replace(/[^\x20-\x7E\n]/g, ' ');
        }
      } else if (mime.startsWith('image/') || ['.png', '.jpg', '.jpeg'].includes(ext)) {
        extractedText = await extractTextFromImage(file.path);
      } else {
        console.log(`[parseMultipleResumes] Skipping unsupported file: ${file.originalname}`);
        continue;
      }

      if (extractedText && extractedText.trim().length > 0) {
        allTexts.push(`--- RESUME FILE ${i + 1}: ${file.originalname} ---\n${extractedText}\n--- END OF FILE ${i + 1} ---`);
        console.log(`[parseMultipleResumes] Extracted ${extractedText.length} chars from ${file.originalname}`);
      } else {
        console.log(`[parseMultipleResumes] No text extracted from ${file.originalname}`);
      }
    }

    // Clean up all uploaded files
    filePaths.forEach(fp => {
      if (fs.existsSync(fp)) {
        try { fs.unlinkSync(fp); } catch (e) {}
      }
    });
    filePaths.length = 0;

    if (allTexts.length === 0) {
      return res.status(400).json({ success: false, message: 'Could not extract any readable text from the uploaded files.' });
    }

    // Combine all extracted texts into one unified document with clear file separators
    const combinedText = allTexts.join('\n\n');
    console.log(`[parseMultipleResumes] Combined ${allTexts.length} files into ${combinedText.length} chars total. Sending to AI parser...`);

    // Send the entire combined text to the AI for unified parsing
    // The AI will see all pages/sections together and return one complete resume structure
    const structuredResume = await aiParseResumeText(combinedText);

    console.log('[parseMultipleResumes] AI parsing complete, returning unified data');
    return res.json({ success: true, resumeData: structuredResume });
  } catch (error) {
    console.error(`[parseMultipleResumes] Error: ${error.message}`);
    // Clean up any remaining files on error
    filePaths.forEach(fp => {
      if (fs.existsSync(fp)) {
        try { fs.unlinkSync(fp); } catch (e) {}
      }
    });
    return res.status(500).json({ success: false, message: 'Server error parsing multiple resume files' });
  }
};

export {
  generateSummary,
  enhanceExperience,
  parseResume,
  parseMultipleResumes,
};