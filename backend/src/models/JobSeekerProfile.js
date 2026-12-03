import mongoose from 'mongoose';

const jobSeekerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    headline: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    currentRole: {
      type: String,
      trim: true,
      default: '',
    },
    currentCompany: {
      type: String,
      trim: true,
      default: '',
    },
    experience: {
      type: String,
      enum: ['0-1', '1-3', '3-5', '5-10', '10+'],
      default: '1-3',
    },
    expectedSalary: {
      type: Number,
      default: 0,
    },
    jobTypePreferences: [{
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'remote'],
    }],
    industryPreferences: [{
      type: String,
      trim: true,
    }],
    skills: [{
      type: String,
      trim: true,
    }],
    linkedinUrl: {
      type: String,
      trim: true,
      default: '',
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: '',
    },
    about: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

jobSeekerProfileSchema.index({ skills: 1 });
jobSeekerProfileSchema.index({ location: 1 });

const JobSeekerProfile = mongoose.model('JobSeekerProfile', jobSeekerProfileSchema);
export default JobSeekerProfile;
