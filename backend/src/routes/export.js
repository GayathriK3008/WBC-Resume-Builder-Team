import { Router } from 'express';
const router = Router();
import { viewHTMLResume, exportPDFResume, exportATSResume } from '../controllers/exportController.js';
import { verifyToken } from '../middleware/auth.js';

// Public view route (used for shareable links and as PDF generation target)
router.get('/:id/view', viewHTMLResume);

// Owner-protected export routes
router.get('/:id/pdf', verifyToken, exportPDFResume);
router.get('/:id/ats', verifyToken, exportATSResume);

export default router;