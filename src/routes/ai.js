import { Router } from 'express';
const router = Router();
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateSummary, enhanceExperience, parseResume } from '../controllers/aiController.js';
import { verifyToken } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer storage configuration for parsing file uploads
const upload = multer({
  dest: path.join(__dirname, '../../uploads/'),
  limits: { fileSize: 5 * 1024 * 1024 },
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

export default router;