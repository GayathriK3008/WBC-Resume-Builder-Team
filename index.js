import './src/config/loadEnv.js';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import connectDB from './src/config/db.js';

// Import routes
import authRoutes from './src/routes/auth.js';
import resumeRoutes from './src/routes/resume.js';
import aiRoutes from './src/routes/ai.js';
import exportRoutes from './src/routes/export.js';
import jobRoutes from './src/routes/jobs.js';
import applicationRoutes from './src/routes/applications.js';
import interviewRoutes from './src/routes/interviews.js';
import adminRoutes from './src/routes/admin.js';
import profileRoutes from './src/routes/profile.js';
import companyRoutes from './src/routes/company.js';
import communicationTemplateRoutes from './src/routes/communicationTemplates.js';

// Initialize app
const app = express();

// Global Middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets/uploads if needed (e.g. for user avatars, temp files)
app.use('/uploads', express.static('uploads'));

// Health check endpoint
app.get('/health', (req, res) => {
  return res.json({ status: 'healthy', timestamp: new Date() });
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/communication-templates', communicationTemplateRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(`Unhandled Error: ${err.message}`);
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

let server;

process.on('unhandledRejection', (error) => {
  console.error(`Unhandled promise rejection: ${error.message}`);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exitCode = 1;
  }
});

try {
  await connectDB();
  server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
} catch (error) {
  console.error(`Server startup failed: ${error.message}`);
  process.exitCode = 1;
}