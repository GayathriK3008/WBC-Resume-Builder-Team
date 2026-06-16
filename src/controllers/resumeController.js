const Resume = require('../models/Resume');

// @desc    Create a new resume
// @route   POST /api/resumes
// @access  Private
const createResume = async (req, res) => {
  try {
    const { title, templateId, basicInfo, education, experience, skills, projects, certifications, customSections } = req.body;

    const resume = await Resume.create({
      userId: req.user.id,
      title: title || 'My Resume',
      templateId: templateId || 'classic',
      basicInfo: basicInfo || { name: req.user.name, email: req.user.email, phone: '', website: '', location: '', summary: '' },
      education: education || [],
      experience: experience || [],
      skills: skills || [],
      projects: projects || [],
      certifications: certifications || [],
      customSections: customSections || [],
      versionHistory: []
    });

    return res.status(201).json({ success: true, resume });
  } catch (error) {
    console.error(`Create Resume Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error creating resume' });
  }
};

// @desc    Get all resumes of current user
// @route   GET /api/resumes
// @access  Private
const getMyResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id }).select('-versionHistory').sort({ updatedAt: -1 });
    return res.json({ success: true, count: resumes.length, resumes });
  } catch (error) {
    console.error(`Get Resumes Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving resumes' });
  }
};

// @desc    Get resume by ID
// @route   GET /api/resumes/:id
// @access  Private (Owner only)
const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Check ownership
    if (resume.userId.toString() !== req.user.id) {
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

// @desc    Update resume details (and push current state to version history)
// @route   PUT /api/resumes/:id
// @access  Private (Owner only)
const updateResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Check ownership
    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this resume' });
    }

    // Create a snapshot of the current data (before applying updates)
    const snapshot = {
      timestamp: new Date(),
      title: resume.title,
      templateId: resume.templateId,
      basicInfo: { ...resume.basicInfo },
      education: resume.education.map(e => ({ ...e.toObject() })),
      experience: resume.experience.map(e => ({ ...e.toObject() })),
      skills: resume.skills.map(s => ({ ...s.toObject() })),
      projects: resume.projects.map(p => ({ ...p.toObject() })),
      certifications: resume.certifications.map(c => ({ ...c.toObject() })),
      customSections: resume.customSections.map(cs => ({
        sectionTitle: cs.sectionTitle,
        items: cs.items.map(item => ({ ...item.toObject() }))
      }))
    };

    // Push snapshot to version history (keep last 15 versions to conserve DB size)
    resume.versionHistory.unshift(snapshot);
    if (resume.versionHistory.length > 15) {
      resume.versionHistory.pop();
    }

    // Fields to update
    const fieldsToUpdate = [
      'title', 'templateId', 'basicInfo', 'education', 
      'experience', 'skills', 'projects', 'certifications', 'customSections'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        resume[field] = req.body[field];
      }
    });

    await resume.save();

    return res.json({ success: true, message: 'Resume updated successfully', resume });
  } catch (error) {
    console.error(`Update Resume Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating resume' });
  }
};

// @desc    Delete resume
// @route   DELETE /api/resumes/:id
// @access  Private (Owner only)
const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Check ownership
    if (resume.userId.toString() !== req.user.id) {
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
const cloneResume = async (req, res) => {
  try {
    const sourceResume = await Resume.findById(req.params.id);

    if (!sourceResume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Check ownership
    if (sourceResume.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to clone this resume' });
    }

    // Create a copy of the source resume data
    const cloneData = {
      userId: req.user.id,
      title: `${sourceResume.title} (Clone)`,
      templateId: sourceResume.templateId,
      basicInfo: { ...sourceResume.basicInfo },
      education: sourceResume.education.map(e => {
        const obj = e.toObject();
        delete obj._id;
        return obj;
      }),
      experience: sourceResume.experience.map(e => {
        const obj = e.toObject();
        delete obj._id;
        return obj;
      }),
      skills: sourceResume.skills.map(s => {
        const obj = s.toObject();
        delete obj._id;
        return obj;
      }),
      projects: sourceResume.projects.map(p => {
        const obj = p.toObject();
        delete obj._id;
        return obj;
      }),
      certifications: sourceResume.certifications.map(c => {
        const obj = c.toObject();
        delete obj._id;
        return obj;
      }),
      customSections: sourceResume.customSections.map(cs => {
        const obj = cs.toObject();
        delete obj._id;
        obj.items = obj.items.map(item => {
          delete item._id;
          return item;
        });
        return obj;
      }),
      versionHistory: [] // Reset history for the clone
    };

    const clonedResume = await Resume.create(cloneData);

    return res.status(201).json({ success: true, message: 'Resume cloned successfully', resume: clonedResume });
  } catch (error) {
    console.error(`Clone Resume Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error cloning resume' });
  }
};

// @desc    Get version history of a resume
// @route   GET /api/resumes/:id/versions
// @access  Private (Owner only)
const getVersionHistory = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id).select('versionHistory userId');

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Check ownership
    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    return res.json({ success: true, versions: resume.versionHistory });
  } catch (error) {
    console.error(`Get Versions Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving version history' });
  }
};

// @desc    Restore a version of a resume
// @route   POST /api/resumes/:id/versions/:versionId/restore
// @access  Private (Owner only)
const restoreVersion = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    // Check ownership
    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Find the version in history
    const versionIndex = resume.versionHistory.findIndex(v => v._id.toString() === req.params.versionId);
    if (versionIndex === -1) {
      return res.status(404).json({ success: false, message: 'Version not found in history' });
    }

    const versionToRestore = resume.versionHistory[versionIndex];

    // Create a snapshot of current data before restoring
    const currentSnapshot = {
      timestamp: new Date(),
      title: resume.title,
      templateId: resume.templateId,
      basicInfo: { ...resume.basicInfo },
      education: resume.education.map(e => ({ ...e.toObject() })),
      experience: resume.experience.map(e => ({ ...e.toObject() })),
      skills: resume.skills.map(s => ({ ...s.toObject() })),
      projects: resume.projects.map(p => ({ ...p.toObject() })),
      certifications: resume.certifications.map(c => ({ ...c.toObject() })),
      customSections: resume.customSections.map(cs => ({
        sectionTitle: cs.sectionTitle,
        items: cs.items.map(item => ({ ...item.toObject() }))
      }))
    };

    // Apply the version data
    resume.title = versionToRestore.title || 'Restored Resume';
    resume.templateId = versionToRestore.templateId || 'classic';
    resume.basicInfo = { ...versionToRestore.basicInfo };
    resume.education = versionToRestore.education;
    resume.experience = versionToRestore.experience;
    resume.skills = versionToRestore.skills;
    resume.projects = versionToRestore.projects;
    resume.certifications = versionToRestore.certifications;
    resume.customSections = versionToRestore.customSections;

    // Shift versionHistory: remove this version from history, push current snapshot to history
    resume.versionHistory.splice(versionIndex, 1);
    resume.versionHistory.unshift(currentSnapshot);

    await resume.save();

    return res.json({ success: true, message: 'Resume restored to previous version successfully', resume });
  } catch (error) {
    console.error(`Restore Version Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error restoring version' });
  }
};

module.exports = {
  createResume,
  getMyResumes,
  getResumeById,
  updateResume,
  deleteResume,
  cloneResume,
  getVersionHistory,
  restoreVersion
};
