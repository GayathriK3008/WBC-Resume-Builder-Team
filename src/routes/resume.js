const express = require('express');
const router = express.Router();
const {
  createResume,
  getMyResumes,
  getResumeById,
  updateResume,
  deleteResume,
  cloneResume,
  getVersionHistory,
  restoreVersion
} = require('../controllers/resumeController');
const { verifyToken } = require('../middleware/auth');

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

module.exports = router;
