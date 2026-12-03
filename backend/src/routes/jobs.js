import express from 'express';
import { verifyToken, checkRole, checkRecruiterApproval } from '../middleware/auth.js';
import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyJobs,
  getRecruiterInsights,
  getJobInsights,
  getJobMatches,
  getFeaturedJobs,
  getSimilarJobs,
} from '../controllers/jobController.js';

const router = express.Router();

// Public routes
router.get('/', getJobs);
router.get('/featured', getFeaturedJobs);

// Protected routes - require recruiter approval
router.post('/', verifyToken, checkRole('recruiter', 'admin'), checkRecruiterApproval, createJob);
router.get('/my-jobs', verifyToken, checkRole('recruiter', 'admin'), getMyJobs);
router.get('/recruiter/insights', verifyToken, checkRole('recruiter', 'admin'), getRecruiterInsights);
router.put('/:id', verifyToken, checkRole('recruiter', 'admin'), checkRecruiterApproval, updateJob);
router.delete('/:id', verifyToken, checkRole('recruiter', 'admin'), checkRecruiterApproval, deleteJob);

// Parameter routes must follow static paths such as /my-jobs.
router.get('/:id/insights', verifyToken, checkRole('recruiter', 'admin'), getJobInsights);
router.get('/:id/matches', verifyToken, checkRole('recruiter', 'admin'), getJobMatches);
router.get('/:id/similar', getSimilarJobs);
router.get('/:id', getJobById);

export default router;