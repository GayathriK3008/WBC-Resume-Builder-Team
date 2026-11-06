import mongoose from 'mongoose';
import User from '../models/User.js';
import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import Interview from '../models/Interview.js';
import RecruiterProfile from '../models/RecruiterProfile.js';
import Company from '../models/Company.js';

const findRecruiterProfileByIdOrUserId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  return RecruiterProfile.findOne({ $or: [{ _id: id }, { user: id }] });
};

// @desc    Get platform statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getPlatformStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalJobs,
      totalApplications,
      totalInterviews,
      activeJobs,
      pendingRecruiters,
    ] = await Promise.all([
      User.countDocuments(),
      Job.countDocuments(),
      JobApplication.countDocuments(),
      Interview.countDocuments(),
      Job.countDocuments({ status: 'active' }),
      RecruiterProfile.countDocuments({
        isApproved: false,
        $or: [{ rejectionReason: '' }, { rejectionReason: { $exists: false } }],
      }),
    ]);

    // Get recent activity
    const recentJobs = await Job.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('companyId', 'name');
    
    const recentApplications = await JobApplication.find()
      .sort({ appliedAt: -1 })
      .limit(5)
      .populate('applicantId', 'name')
      .populate('jobId', 'title');

    return res.json({
      success: true,
      stats: {
        totalUsers,
        totalJobs,
        totalApplications,
        totalInterviews,
        activeJobs,
        pendingRecruiters,
      },
      recentActivity: {
        recentJobs,
        recentApplications,
      },
    });
  } catch (error) {
    console.error(`Get Platform Stats Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving platform stats' });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    
    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ];
    }

    const users = await User.find(query)
      .select('-password -otp -otpExpiry')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    return res.json({
      success: true,
      count: users.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      users,
    });
  } catch (error) {
    console.error(`Get All Users Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving users' });
  }
};

// @desc    Approve recruiter
// @route   PUT /api/admin/recruiters/:id/approve
// @access  Private (Admin only)

const approveRecruiter = async (req, res) => {
  try {
    const recruiterProfile = await findRecruiterProfileByIdOrUserId(req.params.id);

    if (!recruiterProfile) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter profile not found'
      });
    }

    const user = await User.findOne({
      _id: recruiterProfile.user,
      role: 'recruiter'
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter user not found'
      });
    }

    recruiterProfile.isApproved = true;
    recruiterProfile.approvedAt = new Date();
    recruiterProfile.approvedBy = req.user.id;
    recruiterProfile.rejectionReason = '';

    await recruiterProfile.save();

    user.isRecruiterApproved = true;
    await user.save();

    const populatedUser = await User.findById(user._id)
      .select('-password -otp -otpExpiry')
      .populate({
        path: 'recruiterProfile',
        populate: {
          path: 'companyId',
          model: 'Company'
        }
      });

    return res.json({
      success: true,
      message: 'Recruiter approved successfully',
      user: populatedUser
    });

  } catch (error) {
    console.error('Approve Recruiter Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error approving recruiter'
    });
  }
};


// @desc    Reject recruiter
// @route   PUT /api/admin/recruiters/:id/reject
// @access  Private (Admin only)
const rejectRecruiter = async (req, res) => {
  try {
    const profile = await findRecruiterProfileByIdOrUserId(req.params.id);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Recruiter profile not found' });
    }

    const user = await User.findOne({ _id: profile.user, role: 'recruiter' });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Recruiter not found' });
    }

    profile.isApproved = false;
    profile.approvedAt = undefined;
    profile.approvedBy = undefined;
    const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
    profile.rejectionReason = reason || 'Rejected by administrator';
    await profile.save();

    user.isRecruiterApproved = false;
    await user.save();

    return res.json({ success: true, message: 'Recruiter rejected successfully' });
  } catch (error) {
    console.error(`Reject Recruiter Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error rejecting recruiter' });
  }
};

// @desc    Get all pending recruiters
// @route   GET /api/admin/recruiters/pending
// @access  Private (Admin only)
const getPendingRecruiters = async (req, res) => {
  try {
    const profiles = await RecruiterProfile.find({
      isApproved: false,
      $or: [{ rejectionReason: '' }, { rejectionReason: { $exists: false } }],
    })
      .populate('user', 'name email avatar createdAt')
      .populate('companyId')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: profiles.length,
      recruiters: profiles,
    });
  } catch (error) {
    console.error(`Get Pending Recruiters Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving pending recruiters' });
  }
};

// @desc    Get all recruiters (approved + pending)
// @route   GET /api/admin/recruiters
// @access  Private (Admin only)
const getAllRecruiters = async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;

    const query = {};
    if (status === 'approved') query.isApproved = true;
    if (status === 'pending') {
      query.isApproved = false;
      query.$or = [{ rejectionReason: '' }, { rejectionReason: { $exists: false } }];
    }
    if (status === 'rejected') {
      query.isApproved = false;
      query.rejectionReason = { $exists: true, $ne: '' };
    }
    if (search) {
      const matchingUsers = await User.find({
        role: 'recruiter',
        $or: [
          { name: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') },
        ],
      }).select('_id');
      query.user = { $in: matchingUsers.map(u => u._id) };
    }

    const profiles = await RecruiterProfile.find(query)
      .populate('user', 'name email avatar createdAt')
      .populate('companyId')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await RecruiterProfile.countDocuments(query);

    return res.json({
      success: true,
      count: profiles.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      recruiters: profiles,
    });
  } catch (error) {
    console.error(`Get All Recruiters Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving recruiters' });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot delete yourself' });
    }

    await user.deleteOne();

    return res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error(`Delete User Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error deleting user' });
  }
};

// @desc    Get all jobs (admin view)
// @route   GET /api/admin/jobs
// @access  Private (Admin only)
const getAllJobs = async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$text = { $search: search };
    }

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate({
        path: 'companyId',
        select: 'name email',
        populate: {
          path: 'recruiterProfile',
          populate: { path: 'companyId', model: 'Company', select: 'name' },
        },
      });

    const total = await Job.countDocuments(query);

    return res.json({
      success: true,
      count: jobs.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      jobs,
    });
  } catch (error) {
    console.error(`Get All Jobs Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving jobs' });
  }
};

// @desc    Feature/unfeature job
// @route   PUT /api/admin/jobs/:id/feature
// @access  Private (Admin only)
const toggleFeatureJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    job.isFeatured = !job.isFeatured;
    await job.save();

    return res.json({ success: true, message: `Job ${job.isFeatured ? 'featured' : 'unfeatured'} successfully`, job });
  } catch (error) {
    console.error(`Toggle Feature Job Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating job' });
  }
};

// @desc    Get all applications (admin view)
// @route   GET /api/admin/applications
// @access  Private (Admin only)
const getAllApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status) query.status = status;

    const applications = await JobApplication.find(query)
      .sort({ appliedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate({
        path: 'applicantId',
        select: 'name email',
        populate: { path: 'jobSeekerProfile' },
      })
      .populate({
        path: 'companyId',
        select: 'name',
        populate: {
          path: 'recruiterProfile',
          populate: { path: 'companyId', model: 'Company', select: 'name' },
        },
      })
      .populate('jobId', 'title');

    const total = await JobApplication.countDocuments(query);

    return res.json({
      success: true,
      count: applications.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      applications,
    });
  } catch (error) {
    console.error(`Get All Applications Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving applications' });
  }
};

export {
  getPlatformStats,
  getAllUsers,
  getPendingRecruiters,
  getAllRecruiters,
  approveRecruiter,
  rejectRecruiter,
  deleteUser,
  getAllJobs,
  toggleFeatureJob,
  getAllApplications,
};