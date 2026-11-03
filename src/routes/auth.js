import { Router } from 'express';
const router = Router();
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { sendOtp, sendOtpForLogin, verifyOtp, register, login, getMe, googleLogin } from '../controllers/authController.js';
import { updateProfile, uploadAvatar, deleteAvatar } from '../controllers/profileController.js';
import { verifyToken } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer config for avatar uploads
const avatarStorage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads/avatars'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const name = `avatar_${req.user?.id || 'unknown'}_${Date.now()}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('Only image files (jpg, png, gif, webp) are allowed'));
    }
    cb(null, true);
  },
});

// Auth endpoints
router.post('/send-otp', sendOtp);
router.post('/send-otp-login', sendOtpForLogin);
router.post('/verify-otp', verifyOtp);
router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, getMe);
router.post('/google', googleLogin);

// Profile endpoints
router.put('/profile', verifyToken, updateProfile);
router.post('/profile/avatar', verifyToken, upload.single('avatar'), uploadAvatar);
router.delete('/profile/avatar', verifyToken, deleteAvatar);

export default router;