import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 200,
    },
    legalEntityName: {
      type: String,
      trim: true,
      default: '',
    },
    registrationNumber: {
      type: String,
      trim: true,
      default: '',
    },
    taxId: {
      type: String,
      trim: true,
      default: '',
    },
    industry: {
      type: String,
      trim: true,
      default: '',
    },
    companySize: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
      default: '1-10',
    },
    foundedYear: {
      type: Number,
      min: 1900,
      max: new Date().getFullYear(),
    },
    website: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      street: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, default: '' },
      country: { type: String, trim: true, default: '' },
      zipCode: { type: String, trim: true, default: '' },
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    logo: {
      type: String,
      default: '',
    },
    logoCloud: {
      publicId: { type: String, default: '' },
      url: { type: String, default: '' },
      provider: { type: String, enum: ['', 'cloudinary', 's3'], default: '' },
    },
    coverImage: {
      type: String,
      default: '',
    },
    socialLinks: {
      linkedin: { type: String, trim: true, default: '' },
      twitter: { type: String, trim: true, default: '' },
      facebook: { type: String, trim: true, default: '' },
      instagram: { type: String, trim: true, default: '' },
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    verificationDocuments: [{
      documentType: {
        type: String,
        enum: ['registration_certificate', 'tax_certificate', 'business_license', 'other'],
      },
      documentUrl: { type: String },
      uploadedAt: { type: Date, default: Date.now },
    }],
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    verifiedAt: {
      type: Date,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

companySchema.index({ name: 'text', description: 'text', industry: 'text' });
companySchema.index({ industry: 1 });
companySchema.index({ verificationStatus: 1 });
companySchema.index({ 'address.city': 1, 'address.country': 1 });

const Company = mongoose.model('Company', companySchema);
export default Company;
