import Company from '../models/Company.js';
import RecruiterProfile from '../models/RecruiterProfile.js';
import User from '../models/User.js';

const populateUser = async (userId) => {
  return await User.findById(userId)
    .select('-password -otp -otpExpiry')
    .populate('recruiterProfile')
    .populate({
      path: 'recruiterProfile',
      populate: { path: 'companyId', model: 'Company' },
    })
    .populate('jobSeekerProfile');
};

const setupCompany = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role !== 'recruiter') {
      return res.status(403).json({ success: false, message: 'Only recruiters can set up a company' });
    }

    const existingProfile = await RecruiterProfile.findOne({ user: req.user.id });
    if (existingProfile) {
      return res.status(400).json({ success: false, message: 'Company already set up. Use update endpoint instead.' });
    }

    const {
      companyName, legalEntityName, registrationNumber, taxId,
      industry, companySize, foundedYear, website, email, phone,
      address, description, socialLinks,
    } = req.body;

    if (!companyName) {
      return res.status(400).json({ success: false, message: 'Company name is required' });
    }

    const company = await Company.create({
      name: companyName,
      legalEntityName: legalEntityName || '',
      registrationNumber: registrationNumber || '',
      taxId: taxId || '',
      industry: industry || '',
      companySize: companySize || '1-10',
      foundedYear: foundedYear || undefined,
      website: website || '',
      email: email || '',
      phone: phone || '',
      address: address || {},
      description: description || '',
      socialLinks: socialLinks || {},
    });

    const recruiterProfile = await RecruiterProfile.create({
      user: req.user.id,
      companyId: company._id,
      jobTitle: req.body.jobTitle || '',
      department: req.body.department || '',
      phone: req.body.phone || '',
      about: req.body.about || '',
    });

    user.isRecruiterApproved = false;
    await user.save();

    const populatedUser = await populateUser(user._id);

    return res.status(201).json({
      success: true,
      message: 'Company set up successfully. Awaiting admin approval.',
      user: populatedUser,
    });
  } catch (error) {
    console.error(`Setup Company Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error setting up company' });
  }
};

const getMyCompany = async (req, res) => {
  try {
    const profile = await RecruiterProfile.findOne({ user: req.user.id }).populate('companyId');
    if (!profile) {
      return res.status(404).json({ success: false, message: 'No company profile found' });
    }

    return res.json({ success: true, company: profile.companyId, profile });
  } catch (error) {
    console.error(`Get My Company Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error retrieving company' });
  }
};

const updateCompany = async (req, res) => {
  try {
    const profile = await RecruiterProfile.findOne({ user: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'No company profile found' });
    }

    const company = await Company.findById(profile.companyId);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    const {
      companyName, legalEntityName, registrationNumber, taxId,
      industry, companySize, foundedYear, website, email, phone,
      address, description, socialLinks,
      jobTitle, department, recruiterPhone, about,
    } = req.body;

    if (companyName !== undefined) company.name = companyName;
    if (legalEntityName !== undefined) company.legalEntityName = legalEntityName;
    if (registrationNumber !== undefined) company.registrationNumber = registrationNumber;
    if (taxId !== undefined) company.taxId = taxId;
    if (industry !== undefined) company.industry = industry;
    if (companySize !== undefined) company.companySize = companySize;
    if (foundedYear !== undefined) company.foundedYear = foundedYear;
    if (website !== undefined) company.website = website;
    if (email !== undefined) company.email = email;
    if (phone !== undefined) company.phone = phone;
    if (address !== undefined) company.address = { ...company.address, ...address };
    if (description !== undefined) company.description = description;
    if (socialLinks !== undefined) company.socialLinks = { ...company.socialLinks, ...socialLinks };

    await company.save();

    if (jobTitle !== undefined) profile.jobTitle = jobTitle;
    if (department !== undefined) profile.department = department;
    if (recruiterPhone !== undefined) profile.phone = recruiterPhone;
    if (about !== undefined) profile.about = about;

    await profile.save();

    const populatedUser = await populateUser(req.user.id);

    return res.json({
      success: true,
      message: 'Company updated successfully',
      user: populatedUser,
    });
  } catch (error) {
    console.error(`Update Company Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error updating company' });
  }
};

export { setupCompany, getMyCompany, updateCompany };
