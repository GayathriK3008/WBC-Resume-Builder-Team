import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const verifyToken = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.query.token) {
      token = req.query.token;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized, token missing' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey123!');

    req.user = await User.findById(decoded.id)
      .select('-password')
      .populate('recruiterProfile')
      .populate({
        path: 'recruiterProfile',
        populate: { path: 'companyId', model: 'Company' },
      })
      .populate('jobSeekerProfile');

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    next();
  } catch (error) {
    console.error(`Auth Middleware Error: ${error.message}`);
    return res.status(401).json({ success: false, message: 'Not authorized, token invalid' });
  }
};

const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: User role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};

const checkRecruiterApproval = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }
  if (req.user.role === 'admin') {
    return next();
  }
  if (req.user.role === 'recruiter' && !req.user.isRecruiterApproved) {
    return res.status(403).json({
      success: false,
      message: 'Recruiter account not yet approved. Please wait for admin approval.',
    });
  }
  next();
};

export { verifyToken, checkRole, checkRecruiterApproval };