import express from 'express';
import { verifyToken, checkRole } from '../middleware/auth.js';
import {
  applyToJob,
  getMyApplications,
  getJobApplications,
  getRecruiterApplications,
  getRecruiterPipeline,
  compareApplications,
  updateApplicationStatus,
  withdrawApplication,
  saveJob,
  getSavedJobs,
  getApplicantResume,
} from '../controllers/applicationController.js';

const router = express.Router();

// Job Seeker routes
router.post('/', verifyToken, checkRole('job_seeker'), applyToJob);
router.get('/my-applications', verifyToken, checkRole('job_seeker'), getMyApplications);
router.put('/:id/withdraw', verifyToken, checkRole('job_seeker'), withdrawApplication);
router.post('/save-job', verifyToken, checkRole('job_seeker'), saveJob);
router.get('/saved-jobs', verifyToken, checkRole('job_seeker'), getSavedJobs);

// Recruiter routes
router.get('/job/:jobId', verifyToken, checkRole('recruiter', 'admin'), getJobApplications);
router.get('/recruiter', verifyToken, checkRole('recruiter', 'admin'), getRecruiterApplications);
router.get('/recruiter/pipeline', verifyToken, checkRole('recruiter', 'admin'), getRecruiterPipeline);
router.post('/compare', verifyToken, checkRole('recruiter', 'admin'), compareApplications);
router.put('/:id/status', verifyToken, checkRole('recruiter', 'admin'), updateApplicationStatus);
router.get('/:id/resume', verifyToken, checkRole('recruiter', 'admin'), getApplicantResume);

export default router;