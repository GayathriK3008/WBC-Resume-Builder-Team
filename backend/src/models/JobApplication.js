import mongoose from 'mongoose';

const jobApplicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    jobTitle: {
      type: String,
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    applicantName: {
      type: String,
      required: true,
    },
    applicantEmail: {
      type: String,
      required: true,
    },
    applicantPhone: {
      type: String,
      default: '',
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
    },
    coverLetter: {
      type: String,
      default: '',
    },
    expectedSalary: {
      type: Number,
      default: 0,
    },
    availability: {
      type: String,
      enum: ['immediate', '2-weeks', '1-month', '2-months', 'flexible'],
      default: 'immediate',
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn', 'hired'],
      default: 'pending',
    },
    notes: {
      type: String,
      default: '',
    },
    recruiterNotes: {
      type: String,
      default: '',
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    statusHistory: [{
      status: String,
      changedAt: {
        type: Date,
        default: Date.now,
      },
      changedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      notes: String,
    }],
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
jobApplicationSchema.index({ applicantId: 1 });
jobApplicationSchema.index({ jobId: 1 });
jobApplicationSchema.index({ companyId: 1 });
jobApplicationSchema.index({ status: 1 });
jobApplicationSchema.index({ appliedAt: -1 });
jobApplicationSchema.index({ jobId: 1, appliedAt: -1 });
jobApplicationSchema.index({ companyId: 1, appliedAt: -1 });
jobApplicationSchema.index({ applicantId: 1, jobId: 1 }, { unique: true }); // Prevent duplicate applications

const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);
export default JobApplication;