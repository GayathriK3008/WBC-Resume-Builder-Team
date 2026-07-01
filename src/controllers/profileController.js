import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, '../../uploads/avatars');

// Ensure avatars directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  console.log('Created avatars directory:', UPLOADS_DIR);
}

// @desc    Update profile (name, role)
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, role } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (role && ['job_seeker', 'recruiter'].includes(role)) user.role = role;

    await user.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        avatarCloud: user.avatarCloud,
      },
    });
  } catch (error) {
    console.error(`Update Profile Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};

// @desc    Upload avatar image
// @route   POST /api/auth/profile/avatar
// @access  Private
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      // Clean up uploaded file if user not found
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Delete old local avatar if exists
    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const oldPath = path.join(__dirname, '../../', user.avatar);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    // Build the avatar URL (served via express static)
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    user.avatar = avatarUrl;
    // Reset cloud data when uploading locally (future: cloud service sets these)
    user.avatarCloud = { publicId: '', url: '', provider: '' };
    await user.save();

    return res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      avatar: avatarUrl,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error(`Upload Avatar Error: ${error.message}`);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(500).json({ success: false, message: 'Server error uploading avatar' });
  }
};

// @desc    Delete avatar
// @route   DELETE /api/auth/profile/avatar
// @access  Private
const deleteAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Delete local file
    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '../../', user.avatar);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    user.avatar = '';
    user.avatarCloud = { publicId: '', url: '', provider: '' };
    await user.save();

    return res.json({
      success: true,
      message: 'Avatar deleted successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: null,
      },
    });
  } catch (error) {
    console.error(`Delete Avatar Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error deleting avatar' });
  }
};

export { updateProfile, uploadAvatar, deleteAvatar };