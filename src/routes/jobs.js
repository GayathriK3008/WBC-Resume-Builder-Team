import express from 'express';
import { verifyToken, checkRole } from '../middleware/auth.js';
import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyJobs,
  getFeaturedJobs,
  getSimilarJobs,
} from '../controllers/jobController.js';

const router = express.Router();

// Public routes
router.get('/', getJobs);
router.get('/featured', getFeaturedJobs);
router.get('/:id', getJobById);
router.get('/:id/similar', getSimilarJobs);

// Protected routes
router.post('/', verifyToken, checkRole('recruiter', 'admin'), createJob);
router.get('/my-jobs', verifyToken, checkRole('recruiter', 'admin'), getMyJobs);
router.put('/:id', verifyToken, checkRole('recruiter', 'admin'), updateJob);
router.delete('/:id', verifyToken, checkRole('recruiter', 'admin'), deleteJob);

export default router;