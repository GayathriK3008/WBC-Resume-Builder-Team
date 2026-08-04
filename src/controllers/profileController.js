import User from '../models/User.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for avatar uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../../uploads/avatars');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Images only!'));
    }
  }
});

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, avatar } = req.body;
    
    if (name) user.name = name;
    if (avatar) user.avatar = avatar;

    await user.save();

    return res.json({ success: true, message: 'Profile updated successfully', user });
  } catch (error) {
    console.error(`Update Profile Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};

// @desc    Upload avatar
// @route   POST /api/profile/avatar
// @access  Private
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Delete old avatar if exists
    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const oldAvatarPath = path.join(__dirname, '../../..', user.avatar);
      if (fs.existsSync(oldAvatarPath)) {
        fs.unlinkSync(oldAvatarPath);
      }
    }

    // Update user avatar
    user.avatar = `/uploads/avatars/${req.file.filename}`;
    await user.save();

    return res.json({ success: true, message: 'Avatar uploaded successfully', user });
  } catch (error) {
    console.error(`Avatar Upload Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error uploading avatar' });
  }
};

// @desc    Delete avatar
// @route   DELETE /api/profile/avatar
// @access  Private
const deleteAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Delete avatar file if exists
    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const avatarPath = path.join(__dirname, '../../..', user.avatar);
      if (fs.existsSync(avatarPath)) {
        fs.unlinkSync(avatarPath);
      }
    }

    // Clear avatar from user
    user.avatar = null;
    await user.save();

    return res.json({ success: true, message: 'Avatar deleted successfully', user });
  } catch (error) {
    console.error(`Delete Avatar Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error deleting avatar' });
  }
};

// @desc    Update job seeker profile
// @route   PUT /api/profile/job-seeker
// @access  Private (Job Seeker only)
const updateJobSeekerProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role !== 'job_seeker') {
      return res.status(403).json({ success: false, message: 'Only job seekers can update job seeker profile' });
    }

    const {
      headline, location, phone, currentRole, currentCompany,
      experience, expectedSalary, jobTypePreferences, industryPreferences,
      skills, linkedinUrl, githubUrl, portfolioUrl, about
    } = req.body;

    if (headline) user.jobSeekerProfile.headline = headline;
    if (location) user.jobSeekerProfile.location = location;
    if (phone) user.jobSeekerProfile.phone = phone;
    if (currentRole) user.jobSeekerProfile.currentRole = currentRole;
    if (currentCompany) user.jobSeekerProfile.currentCompany = currentCompany;
    if (experience) user.jobSeekerProfile.experience = experience;
    if (expectedSalary !== undefined) user.jobSeekerProfile.expectedSalary = expectedSalary;
    if (jobTypePreferences) user.jobSeekerProfile.jobTypePreferences = jobTypePreferences;
    if (industryPreferences) user.jobSeekerProfile.industryPreferences = industryPreferences;
    if (skills) user.jobSeekerProfile.skills = skills;
    if (linkedinUrl) user.jobSeekerProfile.linkedinUrl = linkedinUrl;
    if (githubUrl) user.jobSeekerProfile.githubUrl = githubUrl;
    if (portfolioUrl) user.jobSeekerProfile.portfolioUrl = portfolioUrl;
    if (about) user.jobSeekerProfile.about = about;

    await user.save();

    return res.json({ success: true, message: 'Job seeker profile updated successfully', user });
  } catch (error) {
    console.error(`Update Job Seeker Profile Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating job seeker profile' });
  }
};

// @desc    Update recruiter profile
// @route   PUT /api/profile/recruiter
// @access  Private (Recruiter only)
const updateRecruiterProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role !== 'recruiter') {
      return res.status(403).json({ success: false, message: 'Only recruiters can update recruiter profile' });
    }

    const {
      companyName, website, location, phone, about, teamSize, industry
    } = req.body;

    if (companyName) user.recruiterProfile.companyName = companyName;
    if (website) user.recruiterProfile.website = website;
    if (location) user.recruiterProfile.location = location;
    if (phone) user.recruiterProfile.phone = phone;
    if (about) user.recruiterProfile.about = about;
    if (teamSize) user.recruiterProfile.teamSize = teamSize;
    if (industry) user.recruiterProfile.industry = industry;

    await user.save();

    return res.json({ success: true, message: 'Recruiter profile updated successfully', user });
  } catch (error) {
    console.error(`Update Recruiter Profile Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating recruiter profile' });
  }
};

export {
  updateProfile,
  uploadAvatar,
  deleteAvatar,
  updateJobSeekerProfile,
  updateRecruiterProfile,
  upload, // Export multer middleware for route usage
};