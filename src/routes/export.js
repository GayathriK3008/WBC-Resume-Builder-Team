const express = require('express');
const router = express.Router();
const { viewHTMLResume, exportPDFResume, exportATSResume } = require('../controllers/exportController');
const { verifyToken } = require('../middleware/auth');

// Public view route (used for shareable links and as PDF generation target)
router.get('/:id/view', viewHTMLResume);

// Owner-protected export routes
router.get('/:id/pdf', verifyToken, exportPDFResume);
router.get('/:id/ats', verifyToken, exportATSResume);

module.exports = router;
