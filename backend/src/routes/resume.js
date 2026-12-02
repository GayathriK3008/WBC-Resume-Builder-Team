import { Router } from 'express';
import {
  createResume,
  getMyResumes,
  getResumesByUserId,
  getResumeById,
  updateResume,
  deleteResume,
  cloneResume,
  getVersionHistory,
  restoreVersion,
} from '../controllers/resumeController.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

// Apply verifyToken middleware to all resume routes
router.use(verifyToken);

// Base route: Create resume & Get logged-in user resumes
router.route('/')
  .post(createResume)
  .get(getMyResumes);

// Static and user-specific paths (must precede parameter route /:id)
router.get('/my-resumes', getMyResumes);
router.get('/user/:userId', getResumesByUserId);

// Parameter routes: Individual resume CRUD operations
router.route('/:id')
  .get(getResumeById)
  .put(updateResume)
  .delete(deleteResume);

// Extra resume utility routes
router.post('/:id/clone', cloneResume);
router.get('/:id/versions', getVersionHistory);
router.post('/:id/versions/:versionId/restore', restoreVersion);

export default router;
