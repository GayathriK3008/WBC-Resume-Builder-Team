import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import RecruiterProfile from '../models/RecruiterProfile.js';

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (Recruiter only)
const createJob = async (req, res) => {
  try {
    const {
      title, description, requirements, responsibilities, benefits,
      location, jobType, salaryRange, experienceLevel, skills,
      industry, applicationDeadline, companyLogo, companyWebsite
    } = req.body;

    if (!title || !description || !requirements || !location) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const user = req.user;
    if (user.role !== 'recruiter' && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only recruiters can post jobs' });
    }

    const job = await Job.create({
      title,
      description,
      requirements,
      responsibilities,
      benefits,
      location,
      jobType,
      salaryRange,
      experienceLevel,
      skills,
      industry,
      companyId: user._id,
      companyName: user.recruiterProfile?.companyId?.name || user.name,
      companyLogo: companyLogo || user.avatar || '',
      companyWebsite: companyWebsite || user.recruiterProfile?.companyId?.website || '',
      applicationDeadline,
      status: 'active',
    });

    return res.status(201).json({ success: true, job });
  } catch (error) {
    console.error(`Create Job Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error creating job' });
  }
};

// @desc    Get all jobs with filters and search
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res) => {
  try {
    const {
      search,
      location,
      jobType,
      experienceLevel,
      industry,
      salaryMin,
      salaryMax,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { isActive: true, status: 'active' };

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    // Filters
    if (location) query.location = new RegExp(location, 'i');
    if (jobType) query.jobType = jobType;
    if (experienceLevel) query.experienceLevel = experienceLevel;
    if (industry) query.industry = new RegExp(industry, 'i');
    
    if (salaryMin || salaryMax) {
      query['salaryRange.min'] = { $gte: salaryMin || 0 };
      if (salaryMax) {
        query['salaryRange.max'] = { $lte: salaryMax };
      }
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const jobs = await Job.find(query)
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate({
        path: 'companyId',
        select: 'name avatar',
        populate: {
          path: 'recruiterProfile',
          populate: { path: 'companyId', model: 'Company', select: 'name logo website industry' },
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
    console.error(`Get Jobs Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving jobs' });
  }
};

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate({
      path: 'companyId',
      select: 'name avatar',
      populate: {
        path: 'recruiterProfile',
        populate: { path: 'companyId', model: 'Company', select: 'name logo website industry' },
      },
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Increment view count
    job.views += 1;
    await job.save();

    return res.json({ success: true, job });
  } catch (error) {
    console.error(`Get Job By ID Error: ${error.message}`);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    return res.status(500).json({ success: false, message: 'Server error retrieving job' });
  }
};

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private (Recruiter/Owner only)
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this job' });
    }

    const fieldsToUpdate = [
      'title', 'description', 'requirements', 'responsibilities', 'benefits',
      'location', 'jobType', 'salaryRange', 'experienceLevel', 'skills',
      'industry', 'applicationDeadline', 'companyLogo', 'companyWebsite', 'status', 'isActive'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();

    return res.json({ success: true, message: 'Job updated successfully', job });
  } catch (error) {
    console.error(`Update Job Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating job' });
  }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private (Recruiter/Owner only)
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this job' });
    }

    await job.deleteOne();

    return res.json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    console.error(`Delete Job Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error deleting job' });
  }
};

// @desc    Get jobs posted by current recruiter
// @route   GET /api/jobs/my-jobs
// @access  Private (Recruiter only)
const getMyJobs = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = { companyId: req.user.id };
    if (status) query.status = status;

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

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
    console.error(`Get My Jobs Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving your jobs' });
  }
};

// @desc    Get featured jobs
// @route   GET /api/jobs/featured
// @access  Public
const getFeaturedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true, status: 'active', isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate({
        path: 'companyId',
        select: 'name avatar',
        populate: {
          path: 'recruiterProfile',
          populate: { path: 'companyId', model: 'Company', select: 'name logo website industry' },
        },
      });

    return res.json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    console.error(`Get Featured Jobs Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving featured jobs' });
  }
};

// @desc    Get similar jobs based on skills and industry
// @route   GET /api/jobs/:id/similar
// @access  Public
const getSimilarJobs = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const similarJobs = await Job.find({
      _id: { $ne: job._id },
      isActive: true,
      status: 'active',
      $or: [
        { skills: { $in: job.skills } },
        { industry: job.industry },
        { location: job.location },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({
        path: 'companyId',
        select: 'name avatar',
        populate: {
          path: 'recruiterProfile',
          populate: { path: 'companyId', model: 'Company', select: 'name logo website industry' },
        },
      });

    return res.json({ success: true, count: similarJobs.length, jobs: similarJobs });
  } catch (error) {
    console.error(`Get Similar Jobs Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving similar jobs' });
  }
};

export {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  getMyJobs,
  getFeaturedJobs,
  getSimilarJobs,
};