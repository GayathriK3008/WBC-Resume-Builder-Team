import mongoose from 'mongoose';
import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import RecruiterProfile from '../models/RecruiterProfile.js';
import {
  calculateApplicationRate,
  calculateSkillMatch,
  createStageCounts,
  getJobRecommendation,
} from '../utils/recruiterFeatures.js';

const parsePagination = (query) => {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 10);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    return null;
  }
  return { page, limit };
};

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (Recruiter only)
const createJob = async (req, res) => {
  try {
    const {
      title, description, requirements, responsibilities, benefits,
      location, jobType, salaryRange, experienceLevel, skills,
      industry, applicationDeadline, companyLogo, companyWebsite, status = 'active'
    } = req.body;

    if (!title || !description || !requirements || !responsibilities || !location) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    if (!['draft', 'active'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Job status must be draft or active' });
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
      status,
      isActive: status === 'active',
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

    if (req.body.status !== undefined && req.body.isActive === undefined) {
      job.isActive = req.body.status === 'active';
    }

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

// @route GET /api/jobs/recruiter/insights
const getRecruiterInsights = async (req, res) => {
  try {
    const jobs = await Job.find({ companyId: req.user.id })
      .select('title views status createdAt')
      .sort({ createdAt: -1 })
      .lean();
    const jobIds = jobs.map((job) => job._id);
    const applicationRows = jobIds.length
      ? await JobApplication.aggregate([
        { $match: { companyId: new mongoose.Types.ObjectId(req.user.id), jobId: { $in: jobIds } } },
        { $group: { _id: '$jobId', count: { $sum: 1 } } },
      ])
      : [];
    const applicationCounts = new Map(applicationRows.map((row) => [row._id.toString(), row.count]));
    const jobInsights = jobs.map((job) => {
      const applicationsCount = applicationCounts.get(job._id.toString()) || 0;
      const views = Number(job.views) || 0;
      return {
        jobId: job._id,
        title: job.title,
        status: job.status,
        views,
        applicationsCount,
        applicationRate: calculateApplicationRate(views, applicationsCount),
      };
    });
    const views = jobInsights.reduce((sum, item) => sum + item.views, 0);
    const applicationsCount = jobInsights.reduce((sum, item) => sum + item.applicationsCount, 0);
    const applicationRate = calculateApplicationRate(views, applicationsCount);
    return res.json({
      success: true,
      insights: {
        jobsCount: jobs.length,
        views,
        applicationsCount,
        applicationRate,
        jobs: jobInsights,
        recommendation: jobs.length
          ? getJobRecommendation({ views, applicationsCount, applicationRate })
          : 'Create a job posting to start tracking recruiter performance.',
      },
    });
  } catch (error) {
    console.error(`Get Recruiter Insights Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving recruiter insights' });
  }
};

// @route GET /api/jobs/:id/insights
const getJobInsights = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid job ID' });
  }
  try {
    const job = await Job.findById(req.params.id).select('companyId views');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view these insights' });
    }

    const rows = await JobApplication.aggregate([
      { $match: { jobId: job._id, companyId: job.companyId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const stages = createStageCounts(rows);
    const applicationsCount = await JobApplication.countDocuments({
      jobId: job._id,
      companyId: job.companyId,
    });
    const views = Number(job.views) || 0;
    const applicationRate = calculateApplicationRate(views, applicationsCount);
    return res.json({
      success: true,
      insights: {
        views,
        applicationsCount,
        applicationRate,
        stages,
        recommendation: getJobRecommendation({ views, applicationsCount, applicationRate }),
      },
    });
  } catch (error) {
    console.error(`Get Job Insights Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving job insights' });
  }
};

// @route GET /api/jobs/:id/matches?page=&limit=
const getJobMatches = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid job ID' });
  }
  const pagination = parsePagination(req.query);
  if (!pagination) {
    return res.status(400).json({ success: false, message: 'page must be positive and limit must be between 1 and 100' });
  }

  try {
    const job = await Job.findById(req.params.id).select('companyId skills');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view candidate matches' });
    }

    const applications = await JobApplication.find({ jobId: job._id, companyId: job.companyId })
      .select('jobId jobTitle status appliedAt applicantName applicantEmail applicantPhone resumeId coverLetter')
      .populate({
        path: 'applicantId',
        select: 'name email avatar',
        populate: { path: 'jobSeekerProfile', select: 'headline location phone currentRole currentCompany experience skills' },
      })
      .populate('resumeId', 'title basicInfo skills experience education')
      .lean();

    const matches = applications.map((record) => {
      const profile = record.applicantId?.jobSeekerProfile || {};
      const resume = record.resumeId || null;
      const { score, matchedSkills, missingSkills } = calculateSkillMatch(job.skills, [
        ...(profile.skills || []),
        ...(resume?.skills || []),
      ]);
      return {
        applicationId: record._id,
        score,
        matchedSkills,
        missingSkills,
        application: {
          jobId: record.jobId,
          jobTitle: record.jobTitle,
          status: record.status,
          appliedAt: record.appliedAt,
          applicant: {
            id: record.applicantId?._id || null,
            name: record.applicantId?.name || record.applicantName,
            email: record.applicantId?.email || record.applicantEmail,
            avatar: record.applicantId?.avatar || '',
            phone: profile.phone || record.applicantPhone || '',
            headline: profile.headline || '',
            location: profile.location || '',
            currentRole: profile.currentRole || '',
            currentCompany: profile.currentCompany || '',
            experience: profile.experience || '',
            skills: profile.skills || [],
          },
          resume: resume ? {
            id: resume._id,
            title: resume.title,
            basicInfo: resume.basicInfo,
            skills: resume.skills || [],
            experience: resume.experience || [],
            education: resume.education || [],
          } : null,
          coverLetter: record.coverLetter || '',
        },
        _sortDate: record.appliedAt ? new Date(record.appliedAt).getTime() : 0,
      };
    }).sort((left, right) => right.score - left.score || right._sortDate - left._sortDate);
    const total = matches.length;
    const pageMatches = matches
      .slice((pagination.page - 1) * pagination.limit, pagination.page * pagination.limit)
      .map(({ _sortDate, ...match }) => match);
    return res.json({
      success: true,
      matches: pageMatches,
      total,
      page: pagination.page,
      limit: pagination.limit,
      pages: Math.ceil(total / pagination.limit),
    });
  } catch (error) {
    console.error(`Get Job Matches Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving candidate matches' });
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
  getRecruiterInsights,
  getJobInsights,
  getJobMatches,
  getFeaturedJobs,
  getSimilarJobs,
};