import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env from backend root
dotenv.config({ path: join(__dirname, '..', '.env') });

// Import User model
const User = (await import('../src/models/User.js')).default;

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || 'admin@jobportal.com')
  .split(',')
  .map(e => e.trim().toLowerCase())
  .filter(Boolean);

async function seedAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aijobportal');
    console.log('Connected to MongoDB');

    for (const email of ADMIN_EMAILS) {
      const existingUser = await User.findOne({ email });

      if (existingUser) {
        // Update role to admin if not already
        if (existingUser.role !== 'admin') {
          existingUser.role = 'admin';
          existingUser.isVerified = true;
          await existingUser.save();
          console.log(`Updated ${email} to admin role`);
        } else {
          console.log(`${email} is already an admin`);
        }
      } else {
        // Create new admin user
        const adminUser = await User.create({
          name: 'Admin',
          email,
          role: 'admin',
          isVerified: true,
          isRecruiterApproved: false,
        });
        console.log(`Created admin user: ${email} (ID: ${adminUser._id})`);
      }
    }

    console.log('\nAdmin seeding complete!');
    console.log('Admin emails:', ADMIN_EMAILS);
    console.log('\nYou can now login with these emails using OTP verification.');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
}

seedAdmin();
