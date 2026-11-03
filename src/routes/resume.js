import { Router } from 'express';
const router = Router();
import {
  createResume,
  getMyResumes,
  getResumeById,
  updateResume,
  deleteResume,
  cloneResume,
  getVersionHistory,
  restoreVersion
} from '../controllers/resumeController.js';
import { verifyToken } from '../middleware/auth.js';

// Apply verifyToken middleware to all resume routes
router.use(verifyToken);

router.route('/')
  .post(createResume)
  .get(getMyResumes);

router.route('/:id')
  .get(getResumeById)
  .put(updateResume)
  .delete(deleteResume);

router.post('/:id/clone', cloneResume);
router.get('/:id/versions', getVersionHistory);
router.post('/:id/versions/:versionId/restore', restoreVersion);

export default router;