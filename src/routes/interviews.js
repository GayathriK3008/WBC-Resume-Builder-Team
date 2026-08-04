import express from 'express';
import { verifyToken, checkRole } from '../middleware/auth.js';
import {
  scheduleInterview,
  getMyInterviews,
  getRecruiterInterviews,
  updateInterview,
  submitInterviewFeedback,
  cancelInterview,
} from '../controllers/interviewController.js';

const router = express.Router();

// Job Seeker routes
router.get('/my-interviews', verifyToken, checkRole('job_seeker'), getMyInterviews);

// Recruiter routes
router.post('/', verifyToken, checkRole('recruiter', 'admin'), scheduleInterview);
router.get('/recruiter', verifyToken, checkRole('recruiter', 'admin'), getRecruiterInterviews);
router.put('/:id', verifyToken, checkRole('recruiter', 'admin'), updateInterview);
router.post('/:id/feedback', verifyToken, checkRole('recruiter', 'admin'), submitInterviewFeedback);
router.put('/:id/cancel', verifyToken, checkRole('recruiter', 'admin'), cancelInterview);

export default router;