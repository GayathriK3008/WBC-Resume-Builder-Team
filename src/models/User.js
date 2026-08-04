import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
    },
    otp: {
      type: String,
    },
    otpExpiry: {
      type: Date,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ['job_seeker', 'recruiter', 'admin'],
      default: 'job_seeker',
    },
    isRecruiterApproved: {
      type: Boolean,
      default: false,
    },
    recruiterProfile: {
      companyName: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
      location: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      about: { type: String, trim: true, default: '' },
      teamSize: { type: String, trim: true, default: '' },
      industry: { type: String, trim: true, default: '' },
    },
    jobSeekerProfile: {
      headline: { type: String, trim: true, default: '' },
      location: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      currentRole: { type: String, trim: true, default: '' },
      currentCompany: { type: String, trim: true, default: '' },
      experience: { type: String, enum: ['0-1', '1-3', '3-5', '5-10', '10+'], default: '1-3' },
      expectedSalary: { type: Number, default: 0 },
      jobTypePreferences: [{
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'internship', 'remote'],
      }],
      industryPreferences: [{ type: String, trim: true }],
      skills: [{ type: String, trim: true }],
      linkedinUrl: { type: String, trim: true, default: '' },
      githubUrl: { type: String, trim: true, default: '' },
      portfolioUrl: { type: String, trim: true, default: '' },
      about: { type: String, trim: true, default: '' },
    },
    googleId: {
      type: String,
    },
    avatar: {
      type: String,
    },
    // Cloud storage fields (future-proof for Cloudinary/S3)
    avatarCloud: {
      publicId: { type: String, default: '' },
      url: { type: String, default: '' },
      provider: { type: String, enum: ['', 'cloudinary', 's3'], default: '' },
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving if it has been modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;