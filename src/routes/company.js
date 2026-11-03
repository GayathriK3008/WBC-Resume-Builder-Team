import express from 'express';
import { verifyToken, checkRole } from '../middleware/auth.js';
import { setupCompany, getMyCompany, updateCompany } from '../controllers/companyController.js';

const router = express.Router();

router.post('/setup', verifyToken, checkRole('recruiter'), setupCompany);
router.get('/my', verifyToken, checkRole('recruiter'), getMyCompany);
router.put('/my', verifyToken, checkRole('recruiter'), updateCompany);

export default router;
