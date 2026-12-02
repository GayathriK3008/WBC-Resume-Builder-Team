import mongoose from 'mongoose';
import Resume from '../models/Resume.js';

// Helper to normalize array descriptions to strings and handle flexible formats
const normalizeResumeData = (data = {}) => {
  const normalized = { ...data };

  // Normalize education descriptions
  if (Array.isArray(normalized.education)) {
    normalized.education = normalized.education.map((edu) => ({
      ...edu,
      description: Array.isArray(edu.description) ? edu.description.join('\n') : (edu.description || ''),
    }));
  }

  // Normalize experience descriptions
  if (Array.isArray(normalized.experience)) {
    normalized.experience = normalized.experience.map((exp) => ({
      ...exp,
      description: Array.isArray(exp.description) ? exp.description.join('\n') : (exp.description || ''),
    }));
  }

  // Normalize project descriptions
  if (Array.isArray(normalized.projects)) {
    normalized.projects = normalized.projects.map((proj) => ({
      ...proj,
      description: Array.isArray(proj.description) ? proj.description.join('\n') : (proj.description || ''),
    }));
  }

  // Normalize skills: support both ['React', 'Node'] and [{ name: 'React', level: 'Expert' }]
  if (Array.isArray(normalized.skills)) {
    normalized.skills = normalized.skills.map((skill) => {
      if (typeof skill === 'string') {
        return { name: skill.trim(), level: '' };
      }
      return {
        name: skill.name || '',
        level: skill.level || '',
      };
    });
  }

  // Normalize languages: support both ['English', 'Spanish'] and [{ name: 'English', proficiency: 'Fluent' }]
  if (Array.isArray(normalized.languages)) {
    normalized.languages = normalized.languages.map((lang) => {
      if (typeof lang === 'string') {
        return { name: lang.trim(), proficiency: '' };
      }
      return {
        name: lang.name || '',
        proficiency: lang.proficiency || '',
      };
    });
  }

  // Normalize personalInfo & basicInfo synchronization
  if (normalized.personalInfo || normalized.basicInfo) {
    const pInfo = normalized.personalInfo || {};
    const bInfo = normalized.basicInfo || {};
    const links = normalized.links || {};

    normalized.personalInfo = {
      fullName: pInfo.fullName || bInfo.name || '',
      email: pInfo.email || bInfo.email || '',
      phone: pInfo.phone || bInfo.phone || '',
      location: pInfo.location || bInfo.location || '',
      summary: pInfo.summary || bInfo.summary || '',
      profilePic: pInfo.profilePic || '',
    };

    normalized.basicInfo = {
      name: normalized.personalInfo.fullName,
      email: normalized.personalInfo.email,
      phone: normalized.personalInfo.phone,
      location: normalized.personalInfo.location,
      summary: normalized.personalInfo.summary,
      website: links.portfolio || bInfo.website || '',
    };

    normalized.links = {
      linkedin: links.linkedin || '',
      github: links.github || '',
      portfolio: links.portfolio || bInfo.website || '',
    };
  }

  return normalized;
};

// @desc    Create a new resume
// @route   POST /api/resumes
// @access  Private
export const createResume = async (req, res) => {
  try {
    const {
      title,
      templateId,
      personalInfo,
      basicInfo,
      education,
      experience,
      skills,
      projects,
      certifications,
      languages,
      links,
      customSections,
    } = req.body;

    const normalized = normalizeResumeData({
      personalInfo: personalInfo || (basicInfo ? {
        fullName: basicInfo.name,
        email: basicInfo.email,
        phone: basicInfo.phone,
        location: basicInfo.location,
        summary: basicInfo.summary,
      } : {
        fullName: req.user?.name || '',
        email: req.user?.email || '',
        phone: '',
        location: '',
        summary: '',
        profilePic: '',
      }),
      basicInfo,
      education,
      experience,
      skills,
      projects,
      certifications,
      languages,
      links,
      customSections,
    });

    const resume = await Resume.create({
      userId: req.user?.id || req.body.userId,
      title: title || 'My Resume',
      templateId: templateId || 'classic',
      personalInfo: normalized.personalInfo,
      basicInfo: normalized.basicInfo,
      education: normalized.education || [],
      experience: normalized.experience || [],
      skills: normalized.skills || [],
      projects: normalized.projects || [],
      certifications: normalized.certifications || [],
      languages: normalized.languages || [],
      links: normalized.links || {},
      customSections: normalized.customSections || [],
      versionHistory: [],
    });

    return res.status(201).json({
      success: true,
      message: 'Resume created successfully',
      resume,
    });
  } catch (error) {
    console.error(`Create Resume Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error creating resume' });
  }
};

// @desc    Get all resumes of current user
// @route   GET /api/resumes
// @access  Private
export const getMyResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id })
      .select('-versionHistory')
      .sort({ updatedAt: -1 });

    return res.json({
      success: true,
      count: resumes.length,
      resumes,
    });
  } catch (error) {
    console.error(`Get Resumes Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving resumes' });
  }
};

// @desc    Get all resumes of a specific user
// @route   GET /api/resumes/user/:userId
// @access  Private (Owner, Admin, or Recruiter)
export const getResumesByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    // Permission check: User can only view their own resumes, unless they are admin or recruiter
    if (
      req.user.id !== userId &&
      req.user.role !== 'admin' &&
      req.user.role !== 'recruiter'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access resumes for this user',
      });
    }

    const resumes = await Resume.find({ userId })
      .select('-versionHistory')
      .sort({ updatedAt: -1 });

    return res.json({
      success: true,
      count: resumes.length,
      resumes,
    });
  } catch (error) {
    console.error(`Get Resumes By User ID Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving user resumes' });
  }
};

// @desc    Get single resume by ID
// @route   GET /api/resumes/:id
// @access  Private (Owner, Admin, or Recruiter)
export const getResumeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid resume ID' });
    }

    const resume = await Resume.findById(id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Ownership or elevated role check
    if (
      resume.userId.toString() !== req.user.id &&
      req.user.role !== 'admin' &&
      req.user.role !== 'recruiter'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to access this resume' });
    }

    return res.json({ success: true, resume });
  } catch (error) {
    console.error(`Get Resume By ID Error: ${error.message}`);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }
    return res.status(500).json({ success: false, message: 'Server error retrieving resume details' });
  }
};

// @desc    Update resume details
// @route   PUT /api/resumes/:id
// @access  Private (Owner or Admin)
export const updateResume = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid resume ID' });
    }

    const resume = await Resume.findById(id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    if (resume.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this resume' });
    }

    // Save snapshot in version history before updating
    const snapshot = {
      timestamp: new Date(),
      title: resume.title,
      templateId: resume.templateId,
      personalInfo: { ...resume.personalInfo?.toObject?.() || resume.personalInfo },
      basicInfo: { ...resume.basicInfo?.toObject?.() || resume.basicInfo },
      education: (resume.education || []).map((e) => ({ ...e.toObject?.() || e })),
      experience: (resume.experience || []).map((e) => ({ ...e.toObject?.() || e })),
      skills: (resume.skills || []).map((s) => ({ ...s.toObject?.() || s })),
      projects: (resume.projects || []).map((p) => ({ ...p.toObject?.() || p })),
      certifications: (resume.certifications || []).map((c) => ({ ...c.toObject?.() || c })),
      languages: (resume.languages || []).map((l) => ({ ...l.toObject?.() || l })),
      links: { ...resume.links?.toObject?.() || resume.links },
      customSections: (resume.customSections || []).map((cs) => ({
        sectionTitle: cs.sectionTitle,
        items: (cs.items || []).map((item) => ({ ...item.toObject?.() || item })),
      })),
    };

    resume.versionHistory.unshift(snapshot);
    if (resume.versionHistory.length > 15) {
      resume.versionHistory.pop();
    }

    // Normalize incoming update data
    const normalizedData = normalizeResumeData(req.body);

    const fieldsToUpdate = [
      'title',
      'templateId',
      'personalInfo',
      'basicInfo',
      'education',
      'experience',
      'skills',
      'projects',
      'certifications',
      'languages',
      'links',
      'customSections',
    ];

    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        resume[field] = normalizedData[field] !== undefined ? normalizedData[field] : req.body[field];
      }
    });

    await resume.save();

    return res.json({
      success: true,
      message: 'Resume updated successfully',
      resume,
    });
  } catch (error) {
    console.error(`Update Resume Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating resume' });
  }
};

// @desc    Delete resume
// @route   DELETE /api/resumes/:id
// @access  Private (Owner or Admin)
export const deleteResume = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid resume ID' });
    }

    const resume = await Resume.findById(id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    if (resume.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this resume' });
    }

    await resume.deleteOne();

    return res.json({ success: true, message: 'Resume deleted successfully' });
  } catch (error) {
    console.error(`Delete Resume Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error deleting resume' });
  }
};

// @desc    Clone a resume
// @route   POST /api/resumes/:id/clone
// @access  Private (Owner only)
export const cloneResume = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid resume ID' });
    }

    const sourceResume = await Resume.findById(id);

    if (!sourceResume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    if (sourceResume.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to clone this resume' });
    }

    const cloneData = {
      userId: req.user.id,
      title: `${sourceResume.title} (Clone)`,
      templateId: sourceResume.templateId,
      personalInfo: { ...sourceResume.personalInfo?.toObject?.() || sourceResume.personalInfo },
      basicInfo: { ...sourceResume.basicInfo?.toObject?.() || sourceResume.basicInfo },
      education: (sourceResume.education || []).map((e) => ({ ...e.toObject?.() || e })),
      experience: (sourceResume.experience || []).map((e) => ({ ...e.toObject?.() || e })),
      skills: (sourceResume.skills || []).map((s) => ({ ...s.toObject?.() || s })),
      projects: (sourceResume.projects || []).map((p) => ({ ...p.toObject?.() || p })),
      certifications: (sourceResume.certifications || []).map((c) => ({ ...c.toObject?.() || c })),
      languages: (sourceResume.languages || []).map((l) => ({ ...l.toObject?.() || l })),
      links: { ...sourceResume.links?.toObject?.() || sourceResume.links },
      customSections: (sourceResume.customSections || []).map((cs) => ({
        sectionTitle: cs.sectionTitle,
        items: (cs.items || []).map((item) => ({ ...item.toObject?.() || item })),
      })),
      versionHistory: [],
    };

    const clonedResume = await Resume.create(cloneData);

    return res.status(201).json({
      success: true,
      message: 'Resume cloned successfully',
      resume: clonedResume,
    });
  } catch (error) {
    console.error(`Clone Resume Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error cloning resume' });
  }
};

// @desc    Get version history of a resume
// @route   GET /api/resumes/:id/versions
// @access  Private (Owner only)
export const getVersionHistory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid resume ID' });
    }

    const resume = await Resume.findById(id).select('versionHistory userId');

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    if (resume.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view versions' });
    }

    return res.json({
      success: true,
      count: resume.versionHistory.length,
      versions: resume.versionHistory,
    });
  } catch (error) {
    console.error(`Get Version History Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving versions' });
  }
};

// @desc    Restore a previous version of a resume
// @route   POST /api/resumes/:id/versions/:versionId/restore
// @access  Private (Owner only)
export const restoreVersion = async (req, res) => {
  try {
    const { id, versionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(versionId)) {
      return res.status(400).json({ success: false, message: 'Invalid ID format' });
    }

    const resume = await Resume.findById(id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    if (resume.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to restore this resume' });
    }

    const targetVersion = resume.versionHistory.id(versionId);

    if (!targetVersion) {
      return res.status(404).json({ success: false, message: 'Version not found' });
    }

    // Save current state before restoring
    const currentSnapshot = {
      timestamp: new Date(),
      title: resume.title,
      templateId: resume.templateId,
      personalInfo: { ...resume.personalInfo?.toObject?.() || resume.personalInfo },
      basicInfo: { ...resume.basicInfo?.toObject?.() || resume.basicInfo },
      education: (resume.education || []).map((e) => ({ ...e.toObject?.() || e })),
      experience: (resume.experience || []).map((e) => ({ ...e.toObject?.() || e })),
      skills: (resume.skills || []).map((s) => ({ ...s.toObject?.() || s })),
      projects: (resume.projects || []).map((p) => ({ ...p.toObject?.() || p })),
      certifications: (resume.certifications || []).map((c) => ({ ...c.toObject?.() || c })),
      languages: (resume.languages || []).map((l) => ({ ...l.toObject?.() || l })),
      links: { ...resume.links?.toObject?.() || resume.links },
      customSections: (resume.customSections || []).map((cs) => ({
        sectionTitle: cs.sectionTitle,
        items: (cs.items || []).map((item) => ({ ...item.toObject?.() || item })),
      })),
    };

    resume.versionHistory.unshift(currentSnapshot);

    // Apply target version data
    resume.title = targetVersion.title || resume.title;
    resume.templateId = targetVersion.templateId || resume.templateId;
    resume.personalInfo = targetVersion.personalInfo || resume.personalInfo;
    resume.basicInfo = targetVersion.basicInfo || resume.basicInfo;
    resume.education = targetVersion.education || [];
    resume.experience = targetVersion.experience || [];
    resume.skills = targetVersion.skills || [];
    resume.projects = targetVersion.projects || [];
    resume.certifications = targetVersion.certifications || [];
    resume.languages = targetVersion.languages || [];
    resume.links = targetVersion.links || {};
    resume.customSections = targetVersion.customSections || [];

    await resume.save();

    return res.json({
      success: true,
      message: 'Resume version restored successfully',
      resume,
    });
  } catch (error) {
    console.error(`Restore Version Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error restoring version' });
  }
};
