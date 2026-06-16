const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { generateSummary, enhanceExperience, parseResume } = require('../controllers/aiController');
const { verifyToken } = require('../middleware/auth');

// Multer storage configuration for parsing file uploads
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 }, // limit to 5MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf' && ext !== '.txt') {
      return cb(new Error('Only PDF and plain text files are allowed'));
    }
    cb(null, true);
  }
});

// Protect all AI assistant routes
router.use(verifyToken);

router.post('/summary', generateSummary);
router.post('/enhance', enhanceExperience);

// Accepts either 'rawText' JSON body or a file upload under 'resume' field
router.post('/parse', upload.single('resume'), parseResume);

// Global error handler for multer limits/filters inside this router
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  } else if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
});

module.exports = router;
