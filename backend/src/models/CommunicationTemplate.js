import mongoose from 'mongoose';

const communicationTemplateSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000,
    },
  },
  { timestamps: true }
);

communicationTemplateSchema.index({ recruiterId: 1, updatedAt: -1 });

const CommunicationTemplate = mongoose.model('CommunicationTemplate', communicationTemplateSchema);
export default CommunicationTemplate;
