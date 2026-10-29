import User from '../models/User.js';
import JobSeekerProfile from '../models/JobSeekerProfile.js';
import RecruiterProfile from '../models/RecruiterProfile.js';
import Company from '../models/Company.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
  limits: { fileSize: 5 * 1024 * 1024 },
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

const populateUser = async (userId) => {
  return await User.findById(userId)
    .select('-password -otp -otpExpiry')
    .populate('recruiterProfile')
    .populate({
      path: 'recruiterProfile',
      populate: { path: 'companyId', model: 'Company' },
    })
    .populate('jobSeekerProfile');
};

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

    const populatedUser = await populateUser(user._id);
    return res.json({ success: true, message: 'Profile updated successfully', user: populatedUser });
  } catch (error) {
    console.error(`Update Profile Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};

const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const oldAvatarPath = path.join(__dirname, '../../..', user.avatar);
      if (fs.existsSync(oldAvatarPath)) {
        fs.unlinkSync(oldAvatarPath);
      }
    }

    user.avatar = `/uploads/avatars/${req.file.filename}`;
    await user.save();

    const populatedUser = await populateUser(user._id);
    return res.json({ success: true, message: 'Avatar uploaded successfully', user: populatedUser });
  } catch (error) {
    console.error(`Avatar Upload Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error uploading avatar' });
  }
};

const deleteAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const avatarPath = path.join(__dirname, '../../..', user.avatar);
      if (fs.existsSync(avatarPath)) {
        fs.unlinkSync(avatarPath);
      }
    }

    user.avatar = null;
    await user.save();

    const populatedUser = await populateUser(user._id);
    return res.json({ success: true, message: 'Avatar deleted successfully', user: populatedUser });
  } catch (error) {
    console.error(`Delete Avatar Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error deleting avatar' });
  }
};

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

    let profile = await JobSeekerProfile.findOne({ user: req.user.id });

    if (!profile) {
      profile = await JobSeekerProfile.create({ user: req.user.id });
    }

    if (headline !== undefined) profile.headline = headline;
    if (location !== undefined) profile.location = location;
    if (phone !== undefined) profile.phone = phone;
    if (currentRole !== undefined) profile.currentRole = currentRole;
    if (currentCompany !== undefined) profile.currentCompany = currentCompany;
    if (experience !== undefined) profile.experience = experience;
    if (expectedSalary !== undefined) profile.expectedSalary = expectedSalary;
    if (jobTypePreferences !== undefined) profile.jobTypePreferences = jobTypePreferences;
    if (industryPreferences !== undefined) profile.industryPreferences = industryPreferences;
    if (skills !== undefined) profile.skills = skills;
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl;
    if (githubUrl !== undefined) profile.githubUrl = githubUrl;
    if (portfolioUrl !== undefined) profile.portfolioUrl = portfolioUrl;
    if (about !== undefined) profile.about = about;

    await profile.save();

    const populatedUser = await populateUser(user._id);
    return res.json({ success: true, message: 'Job seeker profile updated successfully', user: populatedUser });
  } catch (error) {
    console.error(`Update Job Seeker Profile Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating job seeker profile' });
  }
};

const updateRecruiterProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role !== 'recruiter') {
      return res.status(403).json({ success: false, message: 'Only recruiters can update recruiter profile' });
    }

    const { jobTitle, department, phone, about } = req.body;

    let profile = await RecruiterProfile.findOne({ user: req.user.id });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Recruiter profile not found. Please set up your company first.' });
    }

    if (jobTitle !== undefined) profile.jobTitle = jobTitle;
    if (department !== undefined) profile.department = department;
    if (phone !== undefined) profile.phone = phone;
    if (about !== undefined) profile.about = about;

    await profile.save();

    const populatedUser = await populateUser(user._id);
    return res.json({ success: true, message: 'Recruiter profile updated successfully', user: populatedUser });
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
  upload,
};
