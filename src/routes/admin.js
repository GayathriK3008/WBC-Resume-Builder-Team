import express from 'express';
import { verifyToken, checkRole } from '../middleware/auth.js';
import {
  getPlatformStats,
  getAllUsers,
  getPendingRecruiters,
  getAllRecruiters,
  approveRecruiter,
  rejectRecruiter,
  deleteUser,
  getAllJobs,
  toggleFeatureJob,
  getAllApplications,
} from '../controllers/adminController.js';

const router = express.Router();

// Admin routes - all require admin role
router.get('/stats', verifyToken, checkRole('admin'), getPlatformStats);
router.get('/users', verifyToken, checkRole('admin'), getAllUsers);
router.get('/recruiters', verifyToken, checkRole('admin'), getAllRecruiters);
router.get('/recruiters/pending', verifyToken, checkRole('admin'), getPendingRecruiters);
router.put('/recruiters/:id/approve', verifyToken, checkRole('admin'), approveRecruiter);
router.put('/recruiters/:id/reject', verifyToken, checkRole('admin'), rejectRecruiter);
router.delete('/users/:id', verifyToken, checkRole('admin'), deleteUser);
router.get('/jobs', verifyToken, checkRole('admin'), getAllJobs);
router.put('/jobs/:id/feature', verifyToken, checkRole('admin'), toggleFeatureJob);
router.get('/applications', verifyToken, checkRole('admin'), getAllApplications);

export default router;