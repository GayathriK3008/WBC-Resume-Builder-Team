const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
  school: { type: String, default: '' },
  degree: { type: String, default: '' },
  fieldOfStudy: { type: String, default: '' },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
  description: { type: String, default: '' }
}, { _id: true });

const experienceSchema = new mongoose.Schema({
  company: { type: String, default: '' },
  position: { type: String, default: '' },
  location: { type: String, default: '' },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
  description: { type: String, default: '' },
  isCurrent: { type: Boolean, default: false }
}, { _id: true });

const skillSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  level: { type: String, default: '' } // e.g. Beginner, Intermediate, Expert, or empty
}, { _id: true });

const projectSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  description: { type: String, default: '' },
  role: { type: String, default: '' },
  link: { type: String, default: '' },
  technologies: { type: String, default: '' } // comma-separated or text
}, { _id: true });

const certificationSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  issuer: { type: String, default: '' },
  date: { type: String, default: '' },
  link: { type: String, default: '' }
}, { _id: true });

const customSectionItemSchema = new mongoose.Schema({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  date: { type: String, default: '' },
  description: { type: String, default: '' }
}, { _id: true });

const customSectionSchema = new mongoose.Schema({
  sectionTitle: { type: String, required: true },
  items: [customSectionItemSchema]
}, { _id: true });

const resumeDataSchema = {
  title: { type: String, default: 'My Resume' },
  templateId: { type: String, default: 'classic' },
  basicInfo: {
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    website: { type: String, default: '' },
    location: { type: String, default: '' },
    summary: { type: String, default: '' }
  },
  education: [educationSchema],
  experience: [experienceSchema],
  skills: [skillSchema],
  projects: [projectSchema],
  certifications: [certificationSchema],
  customSections: [customSectionSchema]
};

const versionSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  title: { type: String },
  templateId: { type: String },
  basicInfo: {
    name: String,
    email: String,
    phone: String,
    website: String,
    location: String,
    summary: String
  },
  education: [educationSchema],
  experience: [experienceSchema],
  skills: [skillSchema],
  projects: [projectSchema],
  certifications: [certificationSchema],
  customSections: [customSectionSchema]
}, { _id: true });

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ...resumeDataSchema,
  versionHistory: [versionSchema]
}, {
  timestamps: true
});

const Resume = mongoose.model('Resume', resumeSchema);
module.exports = Resume;
