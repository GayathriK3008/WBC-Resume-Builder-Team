import Interview from '../models/Interview.js';
import JobApplication from '../models/JobApplication.js';

// @desc    Schedule an interview
// @route   POST /api/interviews
// @access  Private (Recruiter only)
const scheduleInterview = async (req, res) => {
  try {
    const {
      applicationId,
      type,
      scheduledDate,
      duration,
      location,
      meetingLink,
      interviewerId,
    } = req.body;

    if (!applicationId || !scheduledDate) {
      return res.status(400).json({ success: false, message: 'Application ID and scheduled date are required' });
    }

    if (req.user.role !== 'recruiter' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only recruiters can schedule interviews' });
    }

    const application = await JobApplication.findById(applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to schedule interview for this application' });
    }

    // Use current user as interviewer if not specified
    const finalInterviewerId = interviewerId || req.user.id;

    const interview = await Interview.create({
      applicationId,
      jobId: application.jobId,
      companyId: application.companyId,
      applicantId: application.applicantId,
      interviewerId: finalInterviewerId,
      interviewerName: req.user.name,
      type,
      scheduledDate,
      duration,
      location,
      meetingLink,
      status: 'scheduled',
    });

    // Update application status to interview
    application.status = 'interview';
    application.statusHistory.push({
      status: 'interview',
      changedAt: new Date(),
      changedBy: req.user.id,
      notes: 'Interview scheduled',
    });
    await application.save();

    return res.status(201).json({ success: true, message: 'Interview scheduled successfully', interview });
  } catch (error) {
    console.error(`Schedule Interview Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error scheduling interview' });
  }
};

// @desc    Get interviews for current applicant
// @route   GET /api/interviews/my-interviews
// @access  Private (Job Seeker only)
const getMyInterviews = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = { applicantId: req.user.id };
    if (status) query.status = status;

    const interviews = await Interview.find(query)
      .sort({ scheduledDate: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('applicationId', 'jobTitle status')
      .populate('jobId', 'title location')
      .populate('interviewerId', 'name email avatar');

    const total = await Interview.countDocuments(query);

    return res.json({
      success: true,
      count: interviews.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      interviews,
    });
  } catch (error) {
    console.error(`Get My Interviews Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving interviews' });
  }
};

// @desc    Get interviews for recruiter
// @route   GET /api/interviews/recruiter
// @access  Private (Recruiter only)
const getRecruiterInterviews = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = { companyId: req.user.id };
    if (status) query.status = status;

    const interviews = await Interview.find(query)
      .sort({ scheduledDate: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('applicationId', 'jobTitle status applicantName applicantEmail')
      .populate('jobId', 'title location')
      .populate({
        path: 'applicantId',
        select: 'name email avatar',
        populate: { path: 'jobSeekerProfile' },
      })
      .populate('interviewerId', 'name email');

    const total = await Interview.countDocuments(query);

    return res.json({
      success: true,
      count: interviews.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      interviews,
    });
  } catch (error) {
    console.error(`Get Recruiter Interviews Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving interviews' });
  }
};

// @desc    Update interview details
// @route   PUT /api/interviews/:id
// @access  Private (Recruiter only)
const updateInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (interview.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this interview' });
    }

    const fieldsToUpdate = [
      'type', 'scheduledDate', 'duration', 'location', 'meetingLink', 'status'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        interview[field] = req.body[field];
      }
    });

    await interview.save();

    return res.json({ success: true, message: 'Interview updated successfully', interview });
  } catch (error) {
    console.error(`Update Interview Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating interview' });
  }
};

// @desc    Submit interview feedback
// @route   POST /api/interviews/:id/feedback
// @access  Private (Recruiter only)
const submitInterviewFeedback = async (req, res) => {
  try {
    const {
      rating,
      strengths,
      weaknesses,
      overallAssessment,
      recommendation,
      interviewerNotes,
    } = req.body;

    const interview = await Interview.findById(req.params.id);
    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (interview.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to submit feedback for this interview' });
    }

    interview.feedback = {
      rating,
      strengths,
      weaknesses,
      overallAssessment,
      recommendation,
      interviewerNotes,
    };

    interview.status = 'completed';
    await interview.save();

    // Update application status based on recommendation
    const application = await JobApplication.findById(interview.applicationId);
    if (application) {
      if (recommendation === 'strong-hire' || recommendation === 'hire') {
        application.status = 'offered';
      } else if (recommendation === 'no-hire' || recommendation === 'strong-no-hire') {
        application.status = 'rejected';
      }
      application.statusHistory.push({
        status: application.status,
        changedAt: new Date(),
        changedBy: req.user.id,
        notes: `Interview completed. Recommendation: ${recommendation}`,
      });
      await application.save();
    }

    return res.json({ success: true, message: 'Feedback submitted successfully', interview });
  } catch (error) {
    console.error(`Submit Interview Feedback Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error submitting feedback' });
  }
};

// @desc    Cancel interview
// @route   PUT /api/interviews/:id/cancel
// @access  Private (Recruiter only)
const cancelInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (interview.companyId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this interview' });
    }

    interview.status = 'cancelled';
    await interview.save();

    return res.json({ success: true, message: 'Interview cancelled successfully', interview });
  } catch (error) {
    console.error(`Cancel Interview Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error cancelling interview' });
  }
};

export {
  scheduleInterview,
  getMyInterviews,
  getRecruiterInterviews,
  updateInterview,
  submitInterviewFeedback,
  cancelInterview,
};