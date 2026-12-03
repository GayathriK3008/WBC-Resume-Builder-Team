import mongoose from 'mongoose';
import CommunicationTemplate from '../models/CommunicationTemplate.js';
import JobApplication from '../models/JobApplication.js';
import { sendRecruiterEmail } from '../utils/emailService.js';

export const renderCommunicationTemplate = (value, { applicantName, jobTitle }) => {
  const substitutions = {
    applicantname: applicantName || '',
    candidatename: applicantName || '',
    jobtitle: jobTitle || '',
  };
  return value.replace(/\{\{\s*(applicantName|candidateName|jobTitle)\s*\}\}/gi, (placeholder, key) => (
    Object.prototype.hasOwnProperty.call(substitutions, key.toLowerCase())
      ? substitutions[key.toLowerCase()]
      : placeholder
  ));
};

const validateTemplateFields = (body, partial = false) => {
  const fields = ['name', 'subject', 'body'];
  if (partial && !fields.some((field) => body[field] !== undefined)) {
    return 'At least one template field is required';
  }
  for (const field of fields) {
    if (partial && body[field] === undefined) continue;
    if (typeof body[field] !== 'string' || !body[field].trim()) {
      return `${field} is required`;
    }
  }
  if (body.name?.trim().length > 100) return 'name must be 100 characters or fewer';
  if (body.subject?.trim().length > 200) return 'subject must be 200 characters or fewer';
  if (body.body?.trim().length > 10000) return 'body must be 10000 characters or fewer';
  return '';
};

const listTemplates = async (req, res) => {
  try {
    const templates = await CommunicationTemplate.find({ recruiterId: req.user.id })
      .sort({ updatedAt: -1 })
      .lean();
    return res.json({ success: true, templates });
  } catch (error) {
    console.error(`List Communication Templates Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving templates' });
  }
};

const createTemplate = async (req, res) => {
  const validationError = validateTemplateFields(req.body || {});
  if (validationError) return res.status(400).json({ success: false, message: validationError });

  try {
    const template = await CommunicationTemplate.create({
      recruiterId: req.user.id,
      name: req.body.name,
      subject: req.body.subject,
      body: req.body.body,
    });
    return res.status(201).json({ success: true, template });
  } catch (error) {
    console.error(`Create Communication Template Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error creating template' });
  }
};

const updateTemplate = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid template ID' });
  }
  const validationError = validateTemplateFields(req.body || {}, true);
  if (validationError) return res.status(400).json({ success: false, message: validationError });

  try {
    const template = await CommunicationTemplate.findOne({
      _id: req.params.id,
      recruiterId: req.user.id,
    });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });

    ['name', 'subject', 'body'].forEach((field) => {
      if (req.body[field] !== undefined) template[field] = req.body[field].trim();
    });
    await template.save();
    return res.json({ success: true, template });
  } catch (error) {
    console.error(`Update Communication Template Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating template' });
  }
};

const deleteTemplate = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid template ID' });
  }

  try {
    const template = await CommunicationTemplate.findOneAndDelete({
      _id: req.params.id,
      recruiterId: req.user.id,
    });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    return res.json({ success: true, message: 'Template deleted successfully' });
  } catch (error) {
    console.error(`Delete Communication Template Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error deleting template' });
  }
};

const sendTemplateMessage = async (req, res) => {
  const { applicationId, templateId } = req.body || {};
  if (!mongoose.isValidObjectId(applicationId)) {
    return res.status(400).json({ success: false, message: 'A valid applicationId is required' });
  }
  if (templateId && !mongoose.isValidObjectId(templateId)) {
    return res.status(400).json({ success: false, message: 'Invalid templateId' });
  }

  try {
    const application = await JobApplication.findOne({
      _id: applicationId,
      companyId: req.user.id,
    }).select('applicantEmail applicantName jobTitle');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    let subject;
    let body;
    if (templateId) {
      const template = await CommunicationTemplate.findOne({
        _id: templateId,
        recruiterId: req.user.id,
      }).select('subject body');
      if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
      ({ subject, body } = template);
    } else {
      const validationError = validateTemplateFields({ name: 'Message', subject: req.body?.subject, body: req.body?.body });
      if (validationError) return res.status(400).json({ success: false, message: validationError });
      ({ subject, body } = req.body || {});
    }

    const result = await sendRecruiterEmail({
      to: application.applicantEmail,
      subject: renderCommunicationTemplate(subject, application),
      body: renderCommunicationTemplate(body, application),
    });
    if (!result.success) {
      return res.status(503).json({ success: false, message: 'Email service is unavailable' });
    }
    return res.json({ success: true, message: 'Message sent successfully' });
  } catch (error) {
    console.error(`Send Recruiter Message Error: ${error.message}`);
    return res.status(503).json({ success: false, message: 'Email service is unavailable' });
  }
};

export {
  listTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  sendTemplateMessage,
};
