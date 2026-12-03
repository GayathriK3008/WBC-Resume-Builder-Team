import express from 'express';
import { verifyToken, checkRole } from '../middleware/auth.js';
import {
  updateProfile,
  uploadAvatar,
  deleteAvatar,
  updateJobSeekerProfile,
  updateRecruiterProfile,
  upload,
} from '../controllers/profileController.js';

const router = express.Router();

// All routes require authentication
router.put('/', verifyToken, updateProfile);
router.post('/avatar', verifyToken, upload.single('avatar'), uploadAvatar);
router.delete('/avatar', verifyToken, deleteAvatar);
router.put('/job-seeker', verifyToken, checkRole('job_seeker'), updateJobSeekerProfile);
router.put('/recruiter', verifyToken, checkRole('recruiter'), updateRecruiterProfile);

export default router;