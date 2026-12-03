import express from 'express';
import { verifyToken, checkRole } from '../middleware/auth.js';
import {
  listTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  sendTemplateMessage,
} from '../controllers/communicationTemplateController.js';

const router = express.Router();

router.use(verifyToken, checkRole('recruiter', 'admin'));
router.get('/', listTemplates);
router.post('/', createTemplate);
router.post('/send', sendTemplateMessage);
router.put('/:id', updateTemplate);
router.delete('/:id', deleteTemplate);

export default router;
