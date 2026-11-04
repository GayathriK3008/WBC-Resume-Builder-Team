import mongoose from 'mongoose';
import JobApplication from '../models/JobApplication.js';
import Job from '../models/Job.js';
import SavedJob from '../models/SavedJob.js';
import Resume from '../models/Resume.js';
import { APPLICATION_STATUSES, createStageCounts } from '../utils/recruiterFeatures.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const parsePagination = ({ page = 1, limit = 10 }) => {
  const parsedPage = Number(page);
  const parsedLimit = Number(limit);
  if (!Number.isInteger(parsedPage) || parsedPage < 1) return null;
  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) return null;
  return { page: parsedPage, limit: parsedLimit };
};

// @desc    Apply to a job
// @route   POST /api/applications
// @access  Private (Job Seeker only)
const applyToJob = async (req, res) => {
  try {
    const { jobId, resumeId, coverLetter, expectedSalary, availability } = req.body;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Job ID is required' });
    }

    if (req.user.role !== 'job_seeker') {
      return res.status(403).json({ success: false, message: 'Only job seekers can apply to jobs' });
    }

    // Check if job exists and is active
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    if (!job.isActive || job.status !== 'active') {
      return res.status(400).json({ success: false, message: 'This job is not accepting applications' });
    }

    // Check if already applied
    const existingApplication = await JobApplication.findOne({
      applicantId: req.user.id,
      jobId,
    });
    if (existingApplication) {
      return res.status(400).json({ success: false, message: 'You have already applied to this job' });
    }

    const application = await JobApplication.create({
      jobId,
      jobTitle: job.title,
      companyId: job.companyId,
      companyName: job.companyName,
      applicantId: req.user.id,
      applicantName: req.user.name,
      applicantEmail: req.user.email,
      applicantPhone: req.user.jobSeekerProfile?.phone || '',
      resumeId,
      coverLetter,
      expectedSalary,
      availability,
      status: 'pending',
      statusHistory: [{
        status: 'pending',
        changedAt: new Date(),
        changedBy: req.user.id,
        notes: 'Application submitted',
      }],
    });

    // Update job application count
    job.applicationsCount += 1;
    await job.save();

    return res.status(201).json({ success: true, message: 'Application submitted successfully', application });
  } catch (error) {
    console.error(`Apply to Job Error: ${error.message}`);
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'You have already applied to this job' });
    }
    return res.status(500).json({ success: false, message: 'Server error submitting application' });
  }
};

// @desc    Get applications for current job seeker
// @route   GET /api/applications/my-applications
// @access  Private (Job Seeker only)
const getMyApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = { applicantId: req.user.id };
    if (status) query.status = status;

    const applications = await JobApplication.find(query)
      .sort({ appliedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('jobId', 'title location jobType salaryRange')
      .populate({
        path: 'companyId',
        select: 'name avatar',
        populate: {
          path: 'recruiterProfile',
          populate: { path: 'companyId', model: 'Company', select: 'name logo' },
        },
      });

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
    console.error(`Get My Applications Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving applications' });
  }
};

// @desc    Get applications for a job (Recruiter)
// @route   GET /api/applications/job/:jobId
// @access  Private (Recruiter/Admin only)
const getJobApplications = async (req, res) => {
  try {
    const { status, search } = req.query;
    const pagination = parsePagination(req.query);
    if (!pagination) {
      return res.status(400).json({ success: false, message: 'page must be positive and limit must be between 1 and 100' });
    }
    
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view applications for this job' });
    }

    const query = { jobId: req.params.jobId };
    if (status) {
      if (!APPLICATION_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid application status filter' });
      }
      query.status = status;
    }
    if (typeof search === 'string' && search.trim()) {
      if (search.trim().length > 100) {
        return res.status(400).json({ success: false, message: 'Search text must be 100 characters or fewer' });
      }
      const matcher = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { applicantName: matcher },
        { applicantEmail: matcher },
        { jobTitle: matcher },
      ];
    }

    const applications = await JobApplication.find(query)
      .sort({ appliedAt: -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .populate({
        path: 'applicantId',
        select: 'name email avatar',
        populate: {
          path: 'jobSeekerProfile',
        },
      })
      .populate('resumeId', 'basicInfo skills experience');

    const total = await JobApplication.countDocuments(query);

    return res.json({
      success: true,
      count: applications.length,
      total,
      page: pagination.page,
      pages: Math.ceil(total / pagination.limit),
      applications,
    });
  } catch (error) {
    console.error(`Get Job Applications Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving job applications' });
  }
};

// @desc    Get all applications for recruiter's jobs
// @route   GET /api/applications/recruiter
// @access  Private (Recruiter only)
const getRecruiterApplications = async (req, res) => {
  try {
    const { status, hasResume, search } = req.query;
    const pagination = parsePagination(req.query);
    if (!pagination) {
      return res.status(400).json({ success: false, message: 'page must be positive and limit must be between 1 and 100' });
    }

    const query = { companyId: req.user.id };
    if (status) {
      if (!APPLICATION_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid application status filter' });
      }
      query.status = status;
    }
    if (hasResume === 'true') query.resumeId = { $ne: null };
    if (typeof search === 'string' && search.trim()) {
      if (search.trim().length > 100) {
        return res.status(400).json({ success: false, message: 'Search text must be 100 characters or fewer' });
      }
      const matcher = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { applicantName: matcher },
        { applicantEmail: matcher },
        { jobTitle: matcher },
      ];
    }

    const applications = await JobApplication.find(query)
      .sort({ appliedAt: -1 })
      .skip((pagination.page - 1) * pagination.limit)
      .limit(pagination.limit)
      .populate('jobId', 'title location jobType')
      .populate({
        path: 'applicantId',
        select: 'name email avatar',
        populate: {
          path: 'jobSeekerProfile',
        },
      })
      .populate('resumeId', 'basicInfo skills experience');

    const total = await JobApplication.countDocuments(query);

    return res.json({
      success: true,
      count: applications.length,
      total,
      page: pagination.page,
      pages: Math.ceil(total / pagination.limit),
      applications,
    });
  } catch (error) {
    console.error(`Get Recruiter Applications Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving applications' });
  }
};

// @route GET /api/applications/recruiter/pipeline?jobId=
const getRecruiterPipeline = async (req, res) => {
  try {
    const match = req.user.role === 'admin'
      ? {}
      : { companyId: new mongoose.Types.ObjectId(req.user.id) };
    if (req.query.jobId) {
      if (!mongoose.isValidObjectId(req.query.jobId)) {
        return res.status(400).json({ success: false, message: 'Invalid jobId' });
      }
      const job = await Job.findById(req.query.jobId).select('companyId');
      if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
      if (job.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized to view this job pipeline' });
      }
      match.jobId = job._id;
    }

    const rows = await JobApplication.aggregate([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const stages = createStageCounts(rows);
    const total = await JobApplication.countDocuments(match);
    return res.json({ success: true, stages, total });
  } catch (error) {
    console.error(`Get Recruiter Pipeline Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving application pipeline' });
  }
};

// @route POST /api/applications/compare
const compareApplications = async (req, res) => {
  const { applicationIds } = req.body || {};
  if (!Array.isArray(applicationIds) || applicationIds.length < 2 || applicationIds.length > 10) {
    return res.status(400).json({ success: false, message: 'applicationIds must contain between 2 and 10 IDs' });
  }
  if (
    applicationIds.some((id) => typeof id !== 'string' || !mongoose.isValidObjectId(id)) ||
    new Set(applicationIds.map((id) => id.toLowerCase())).size !== applicationIds.length
  ) {
    return res.status(400).json({ success: false, message: 'applicationIds must be unique valid IDs' });
  }

  try {
    const records = await JobApplication.find({
      _id: { $in: applicationIds },
      companyId: req.user.id,
    })
      .select('jobId jobTitle status appliedAt applicantName applicantEmail applicantPhone resumeId coverLetter expectedSalary availability')
      .populate({
        path: 'applicantId',
        select: 'name email avatar',
        populate: {
          path: 'jobSeekerProfile',
          select: 'headline location phone currentRole currentCompany experience skills linkedinUrl githubUrl portfolioUrl',
        },
      })
      .populate('resumeId', 'title basicInfo skills experience education projects certifications')
      .lean();

    if (records.length !== applicationIds.length) {
      return res.status(404).json({ success: false, message: 'One or more applications were not found or are not accessible' });
    }

    const byId = new Map(records.map((record) => [record._id.toString().toLowerCase(), record]));
    const applications = applicationIds.map((id) => {
      const record = byId.get(id.toLowerCase());
      const profile = record.applicantId?.jobSeekerProfile || {};
      const resume = record.resumeId;
      return {
        applicationId: record._id,
        jobId: record.jobId,
        jobTitle: record.jobTitle,
        status: record.status,
        appliedAt: record.appliedAt,
        coverLetter: record.coverLetter || '',
        expectedSalary: record.expectedSalary || 0,
        availability: record.availability,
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
          linkedinUrl: profile.linkedinUrl || '',
          githubUrl: profile.githubUrl || '',
          portfolioUrl: profile.portfolioUrl || '',
        },
        resume: resume ? {
          id: resume._id,
          title: resume.title,
          basicInfo: resume.basicInfo,
          skills: resume.skills || [],
          experience: resume.experience || [],
          education: resume.education || [],
          projects: resume.projects || [],
          certifications: resume.certifications || [],
        } : null,
      };
    });

    return res.json({ success: true, applications });
  } catch (error) {
    console.error(`Compare Applications Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error comparing applications' });
  }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private (Recruiter/Admin only)
const updateApplicationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }
    if (!APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid application status' });
    }

    const application = await JobApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Check authorization
    if (application.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this application' });
    }

    // Add to status history
    application.statusHistory.push({
      status,
      changedAt: new Date(),
      changedBy: req.user.id,
      notes: notes || '',
    });

    application.status = status;
    if (notes) application.recruiterNotes = notes;

    await application.save();

    return res.json({ success: true, message: 'Application status updated', application });
  } catch (error) {
    console.error(`Update Application Status Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating application status' });
  }
};

// @desc    Withdraw application
// @route   PUT /api/applications/:id/withdraw
// @access  Private (Job Seeker only)
const withdrawApplication = async (req, res) => {
  try {
    const application = await JobApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.applicantId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to withdraw this application' });
    }

    application.status = 'withdrawn';
    application.statusHistory.push({
      status: 'withdrawn',
      changedAt: new Date(),
      changedBy: req.user.id,
      notes: 'Application withdrawn by applicant',
    });

    await application.save();

    return res.json({ success: true, message: 'Application withdrawn successfully', application });
  } catch (error) {
    console.error(`Withdraw Application Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error withdrawing application' });
  }
};

// @desc    Save/Unsave a job
// @route   POST /api/applications/save-job
// @access  Private (Job Seeker only)
const saveJob = async (req, res) => {
  try {
    const { jobId, notes } = req.body;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Job ID is required' });
    }

    if (req.user.role !== 'job_seeker') {
      return res.status(403).json({ success: false, message: 'Only job seekers can save jobs' });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Check if already saved
    const existingSaved = await SavedJob.findOne({
      userId: req.user.id,
      jobId,
    });

    if (existingSaved) {
      // Unsave if already saved
      await existingSaved.deleteOne();
      return res.json({ success: true, message: 'Job removed from saved', saved: false });
    }

    // Save the job
    const savedJob = await SavedJob.create({
      userId: req.user.id,
      jobId,
      notes: notes || '',
    });

    return res.status(201).json({ success: true, message: 'Job saved successfully', saved: true, savedJob });
  } catch (error) {
    console.error(`Save Job Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error saving job' });
  }
};

// @desc    Get saved jobs
// @route   GET /api/applications/saved-jobs
// @access  Private (Job Seeker only)
const getSavedJobs = async (req, res) => {
  try {
    const savedJobs = await SavedJob.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('jobId', 'title location jobType salaryRange companyLogo companyName');

    return res.json({ success: true, count: savedJobs.length, savedJobs });
  } catch (error) {
    console.error(`Get Saved Jobs Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving saved jobs' });
  }
};

// @desc    Get applicant resume for a specific application
// @route   GET /api/applications/:id/resume
// @access  Private (Recruiter/Admin only)
const getApplicantResume = async (req, res) => {
  try {
    const application = await JobApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Check authorization - only the job's recruiter or admin can view
    const job = await Job.findById(application.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this resume' });
    }

    if (!application.resumeId) {
      return res.status(404).json({ success: false, message: 'No resume attached to this application' });
    }

    const resume = await Resume.findById(application.resumeId);
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    return res.json({ success: true, resume });
  } catch (error) {
    console.error(`Get Applicant Resume Error: ${error.message}`);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    return res.status(500).json({ success: false, message: 'Server error retrieving resume' });
  }
};

export {
  applyToJob,
  getMyApplications,
  getJobApplications,
  getRecruiterApplications,
  getRecruiterPipeline,
  compareApplications,
  updateApplicationStatus,
  withdrawApplication,
  saveJob,
  getSavedJobs,
  getApplicantResume,
};