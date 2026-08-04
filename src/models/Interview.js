import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobApplication',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    interviewerName: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['phone', 'video', 'technical', 'onsite', 'panel'],
      default: 'video',
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number,
      default: 60, // in minutes
    },
    location: {
      type: String,
      default: '',
    },
    meetingLink: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
      default: 'scheduled',
    },
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
        default: 0,
      },
      strengths: {
        type: String,
        default: '',
      },
      weaknesses: {
        type: String,
        default: '',
      },
      overallAssessment: {
        type: String,
        default: '',
      },
      recommendation: {
        type: String,
        enum: ['strong-hire', 'hire', 'no-hire', 'strong-no-hire'],
        default: '',
      },
      interviewerNotes: {
        type: String,
        default: '',
      },
    },
    reminderSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
interviewSchema.index({ applicationId: 1 });
interviewSchema.index({ jobId: 1 });
interviewSchema.index({ applicantId: 1 });
interviewSchema.index({ interviewerId: 1 });
interviewSchema.index({ scheduledDate: 1 });
interviewSchema.index({ status: 1 });

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;