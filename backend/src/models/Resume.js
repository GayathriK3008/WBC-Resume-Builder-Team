import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    school: { type: String, default: '', trim: true },
    degree: { type: String, default: '', trim: true },
    fieldOfStudy: { type: String, default: '', trim: true },
    startDate: { type: String, default: '', trim: true },
    endDate: { type: String, default: '', trim: true },
    grade: { type: String, default: '', trim: true },
    description: { type: mongoose.Schema.Types.Mixed, default: '' },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, default: '', trim: true },
    position: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    startDate: { type: String, default: '', trim: true },
    endDate: { type: String, default: '', trim: true },
    description: { type: mongoose.Schema.Types.Mixed, default: '' },
    isCurrent: { type: Boolean, default: false },
  },
  { _id: true }
);

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true },
    level: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true },
    description: { type: mongoose.Schema.Types.Mixed, default: '' },
    role: { type: String, default: '', trim: true },
    link: { type: String, default: '', trim: true },
    technologies: { type: mongoose.Schema.Types.Mixed, default: '' },
  },
  { _id: true }
);

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true },
    issuer: { type: String, default: '', trim: true },
    date: { type: String, default: '', trim: true },
    link: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const languageSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true },
    proficiency: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const customSectionItemSchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true },
    subtitle: { type: String, default: '', trim: true },
    date: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const customSectionSchema = new mongoose.Schema(
  {
    sectionTitle: { type: String, required: true, trim: true },
    items: [customSectionItemSchema],
  },
  { _id: true }
);

// Personal Information Schema
const personalInfoSchema = new mongoose.Schema(
  {
    fullName: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    summary: { type: String, default: '', trim: true },
    profilePic: { type: String, default: '', trim: true },
  },
  { _id: false }
);

// Links Schema
const linksSchema = new mongoose.Schema(
  {
    linkedin: { type: String, default: '', trim: true },
    github: { type: String, default: '', trim: true },
    portfolio: { type: String, default: '', trim: true },
  },
  { _id: false }
);

// Basic Info Schema for backward compatibility
const basicInfoSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    website: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    summary: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const versionSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    title: { type: String, default: 'My Resume' },
    templateId: { type: String, default: 'classic' },
    personalInfo: personalInfoSchema,
    basicInfo: basicInfoSchema,
    education: [educationSchema],
    experience: [experienceSchema],
    skills: [skillSchema],
    projects: [projectSchema],
    certifications: [certificationSchema],
    languages: [languageSchema],
    links: linksSchema,
    customSections: [customSectionSchema],
  },
  { _id: true }
);

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'My Resume',
      trim: true,
    },
    templateId: {
      type: String,
      default: 'classic',
      trim: true,
    },
    personalInfo: {
      type: personalInfoSchema,
      default: () => ({}),
    },
    basicInfo: {
      type: basicInfoSchema,
      default: () => ({}),
    },
    education: {
      type: [educationSchema],
      default: [],
    },
    experience: {
      type: [experienceSchema],
      default: [],
    },
    skills: {
      type: [skillSchema],
      default: [],
    },
    projects: {
      type: [projectSchema],
      default: [],
    },
    certifications: {
      type: [certificationSchema],
      default: [],
    },
    languages: {
      type: [languageSchema],
      default: [],
    },
    links: {
      type: linksSchema,
      default: () => ({}),
    },
    customSections: {
      type: [customSectionSchema],
      default: [],
    },
    versionHistory: {
      type: [versionSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Synchronize personalInfo and basicInfo before validation/saving
resumeSchema.pre('validate', function () {
  if (!this.personalInfo) this.personalInfo = {};
  if (!this.basicInfo) this.basicInfo = {};
  if (!this.links) this.links = {};

  // If personalInfo provided, sync to basicInfo
  if (this.personalInfo.fullName && !this.basicInfo.name) {
    this.basicInfo.name = this.personalInfo.fullName;
  } else if (this.basicInfo.name && !this.personalInfo.fullName) {
    this.personalInfo.fullName = this.basicInfo.name;
  }

  if (this.personalInfo.email && !this.basicInfo.email) {
    this.basicInfo.email = this.personalInfo.email;
  } else if (this.basicInfo.email && !this.personalInfo.email) {
    this.personalInfo.email = this.basicInfo.email;
  }

  if (this.personalInfo.phone && !this.basicInfo.phone) {
    this.basicInfo.phone = this.personalInfo.phone;
  } else if (this.basicInfo.phone && !this.personalInfo.phone) {
    this.personalInfo.phone = this.basicInfo.phone;
  }

  if (this.personalInfo.location && !this.basicInfo.location) {
    this.basicInfo.location = this.personalInfo.location;
  } else if (this.basicInfo.location && !this.personalInfo.location) {
    this.personalInfo.location = this.basicInfo.location;
  }

  if (this.personalInfo.summary && !this.basicInfo.summary) {
    this.basicInfo.summary = this.personalInfo.summary;
  } else if (this.basicInfo.summary && !this.personalInfo.summary) {
    this.personalInfo.summary = this.basicInfo.summary;
  }

  if (this.links.portfolio && !this.basicInfo.website) {
    this.basicInfo.website = this.links.portfolio;
  } else if (this.basicInfo.website && !this.links.portfolio) {
    this.links.portfolio = this.basicInfo.website;
  }
});

// Index for performant querying of user resumes
resumeSchema.index({ userId: 1, updatedAt: -1 });

const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;
