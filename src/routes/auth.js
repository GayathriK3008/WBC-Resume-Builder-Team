const express = require('express');
const router = express.Router();
const { sendOtp, sendOtpForLogin, verifyOtp, register, login, getMe, googleLogin } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

// Auth endpoints
router.post('/send-otp', sendOtp);
router.post('/send-otp-login', sendOtpForLogin);
router.post('/verify-otp', verifyOtp);
router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, getMe);
router.post('/google', googleLogin);

module.exports = router;
