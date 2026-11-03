import { Router } from 'express';
const router = Router();
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateSummary, enhanceExperience, parseResume, parseMultipleResumes } from '../controllers/aiController.js';
import { verifyToken } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer storage configuration for parsing file uploads
const upload = multer({
  dest: path.join(__dirname, '../../uploads/'),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file for image/document uploads
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = ['.pdf', '.txt', '.doc', '.docx', '.png', '.jpg', '.jpeg'];
    if (!allowed.includes(ext)) {
      return cb(new Error('Unsupported file type. Please upload PDF, DOC, DOCX, TXT, PNG, or JPG.'));
    }
    cb(null, true);
  }
});

// Protect all AI assistant routes
router.use(verifyToken);

router.post('/summary', generateSummary);
router.post('/enhance', enhanceExperience);

// Single file upload (field name: 'resume')
router.post('/parse', upload.single('resume'), parseResume);

// Multiple file upload (field name: 'resumes' - accepts up to 10 files)
router.post('/parse-multiple', upload.array('resumes', 10), parseMultipleResumes);

// Global error handler for multer limits/filters inside this router
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  } else if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
});

export default router;