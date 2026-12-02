import '../src/config/loadEnv.js';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Company from '../src/models/Company.js';
import RecruiterProfile from '../src/models/RecruiterProfile.js';
import JobSeekerProfile from '../src/models/JobSeekerProfile.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/jobportal';

async function migrate() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to database.');

    // Migrate Job Seekers
    console.log('\n--- Migrating Job Seeker Profiles ---');
    const jobSeekers = await User.find({ role: 'job_seeker' });
    console.log(`Found ${jobSeekers.length} job seekers`);

    let jsMigrated = 0;
    for (const user of jobSeekers) {
      const existingProfile = await JobSeekerProfile.findOne({ user: user._id });
      if (existingProfile) {
        console.log(`  Profile already exists for ${user.email}, skipping.`);
        continue;
      }

      const profileData = user.jobSeekerProfile || {};
      if (Object.keys(profileData).length > 0 && Object.values(profileData).some(v => v && v !== '' && v !== 0 && !(Array.isArray(v) && v.length === 0))) {
        await JobSeekerProfile.create({
          user: user._id,
          headline: profileData.headline || '',
          location: profileData.location || '',
          phone: profileData.phone || '',
          currentRole: profileData.currentRole || '',
          currentCompany: profileData.currentCompany || '',
          experience: profileData.experience || '1-3',
          expectedSalary: profileData.expectedSalary || 0,
          jobTypePreferences: profileData.jobTypePreferences || [],
          industryPreferences: profileData.industryPreferences || [],
          skills: profileData.skills || [],
          linkedinUrl: profileData.linkedinUrl || '',
          githubUrl: profileData.githubUrl || '',
          portfolioUrl: profileData.portfolioUrl || '',
          about: profileData.about || '',
        });
        jsMigrated++;
        console.log(`  Migrated profile for ${user.email}`);
      } else {
        await JobSeekerProfile.create({ user: user._id });
        console.log(`  Created empty profile for ${user.email}`);
      }
    }
    console.log(`Migrated ${jsMigrated} job seeker profiles.`);

    // Migrate Recruiters
    console.log('\n--- Migrating Recruiter Profiles ---');
    const recruiters = await User.find({ role: 'recruiter' });
    console.log(`Found ${recruiters.length} recruiters`);

    let rpMigrated = 0;
    for (const user of recruiters) {
      const existingProfile = await RecruiterProfile.findOne({ user: user._id });
      if (existingProfile) {
        console.log(`  Profile already exists for ${user.email}, skipping.`);
        continue;
      }

      const profileData = user.recruiterProfile || {};
      let company = null;

      if (profileData.companyName) {
        company = await Company.create({
          name: profileData.companyName,
          website: profileData.website || '',
          phone: profileData.phone || '',
          description: profileData.about || '',
          industry: profileData.industry || '',
          companySize: profileData.teamSize || '1-10',
        });
        console.log(`  Created company "${company.name}" for ${user.email}`);
      } else {
        company = await Company.create({
          name: `${user.name || user.email}'s Company`,
        });
        console.log(`  Created default company for ${user.email}`);
      }

      await RecruiterProfile.create({
        user: user._id,
        companyId: company._id,
        phone: profileData.phone || '',
        about: profileData.about || '',
        isApproved: user.isRecruiterApproved || false,
      });
      rpMigrated++;
      console.log(`  Migrated recruiter profile for ${user.email}`);
    }
    console.log(`Migrated ${rpMigrated} recruiter profiles.`);

    // Clean up embedded profiles from User documents
    console.log('\n--- Cleaning up User documents ---');
    const cleanupResult = await User.updateMany(
      {},
      { $unset: { recruiterProfile: '', jobSeekerProfile: '' } }
    );
    console.log(`Cleaned up ${cleanupResult.modifiedCount} user documents.`);

    console.log('\nMigration complete!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
