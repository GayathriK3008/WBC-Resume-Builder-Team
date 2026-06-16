require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Resume = require('./src/models/Resume');
const authController = require('./src/controllers/authController');
const resumeController = require('./src/controllers/resumeController');
const aiHelper = require('./src/utils/aiHelper');
const { getHTMLTemplate, getATSTextFormat } = require('./src/utils/pdfTemplates');
const puppeteer = require('puppeteer');

// Simple assertion helper
const assert = (condition, message) => {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
  console.log(`[PASS] ${message}`);
};

const runTests = async () => {
  console.log('Starting Backend Integration Tests...\n');

  // 1. Database Connection
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aijobportal');
    console.log('Connected to MongoDB successfully.');
  } catch (err) {
    console.error('Database connection failed. Make sure MongoDB is running.');
    process.exit(1);
  }

  // Clean database before tests
  await User.deleteMany({ email: /test.*@example\.com/ });
  await Resume.deleteMany({ title: /Test Resume.*/ });

  let testUser = null;
  let resumeId = null;
  let versionId = null;
  let clonedId = null;

  try {
    // 2. Auth Tests
    console.log('\n--- Running Auth Tests ---');
    
    // Register User
    const mockResRegister = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        this.body = data;
        return this;
      }
    };
    
    await authController.register({
      body: {
        name: 'Test JobSeeker',
        email: 'test.seeker@example.com',
        password: 'password123',
        role: 'job_seeker'
      }
    }, mockResRegister);

    assert(mockResRegister.statusCode === 201, 'User registration succeeds with 201');
    assert(mockResRegister.body.success === true, 'Registration body indicates success');
    assert(mockResRegister.body.user.role === 'job_seeker', 'User is created as job_seeker');
    
    // Login User
    const mockResLogin = {
      status(code) { this.statusCode = code; return this; },
      json(data) { this.body = data; return this; }
    };

    await authController.login({
      body: {
        email: 'test.seeker@example.com',
        password: 'password123'
      }
    }, mockResLogin);

    assert(mockResLogin.statusCode === 200 || mockResLogin.statusCode === undefined, 'User login succeeds');
    assert(mockResLogin.body.token !== undefined, 'JWT token returned on login');

    // Retrieve User instance for testing resume
    testUser = await User.findOne({ email: 'test.seeker@example.com' });
    assert(testUser !== null, 'User found in DB');

    // Google Login OAuth Mock Verification
    const mockResGoogle = {
      status(code) { this.statusCode = code; return this; },
      json(data) { this.body = data; return this; }
    };

    await authController.googleLogin({
      body: {
        idToken: 'mock_Google-OAuth-User_test.google@example.com_google-mock-id-56789',
        role: 'job_seeker'
      }
    }, mockResGoogle);

    assert(mockResGoogle.statusCode === 200 || mockResGoogle.statusCode === undefined, 'Google Login Mock succeeds');
    assert(mockResGoogle.body.user.email === 'test.google@example.com', 'Google email parsed correctly');

    // 3. Resume Tests
    console.log('\n--- Running Resume Tests ---');

    // Create Resume
    const mockResCreateResume = {
      status(code) { this.statusCode = code; return this; },
      json(data) { this.body = data; return this; }
    };

    await resumeController.createResume({
      user: { id: testUser._id.toString(), name: testUser.name, email: testUser.email },
      body: {
        title: 'Test Resume 1',
        templateId: 'classic',
        basicInfo: {
          name: 'Test JobSeeker',
          email: 'test.seeker@example.com',
          phone: '123-456-7890',
          summary: 'Experienced developer'
        },
        education: [{
          school: 'State University',
          degree: 'Bachelor of Science',
          fieldOfStudy: 'Computer Science',
          startDate: '2020',
          endDate: '2024',
          description: 'Graduated with Honors'
        }],
        experience: [{
          company: 'Tech Corp',
          position: 'Full Stack Engineer',
          location: 'San Francisco, CA',
          startDate: '2024-01',
          endDate: 'Present',
          description: 'Developing awesome web features.',
          isCurrent: true
        }]
      }
    }, mockResCreateResume);

    assert(mockResCreateResume.statusCode === 201, 'Resume creation succeeds');
    assert(mockResCreateResume.body.resume.title === 'Test Resume 1', 'Resume created with correct title');
    resumeId = mockResCreateResume.body.resume._id;

    // Update Resume (should push first version into history)
    const mockResUpdateResume = {
      status(code) { this.statusCode = code; return this; },
      json(data) { this.body = data; return this; }
    };

    await resumeController.updateResume({
      user: { id: testUser._id.toString() },
      params: { id: resumeId.toString() },
      body: {
        title: 'Test Resume 1 - Updated',
        basicInfo: {
          name: 'Test JobSeeker',
          email: 'test.seeker@example.com',
          phone: '098-765-4321',
          summary: 'Experienced developer with backend skills'
        },
        skills: [{ name: 'React', level: 'Expert' }, { name: 'Node.js', level: 'Expert' }]
      }
    }, mockResUpdateResume);

    assert(mockResUpdateResume.statusCode === 200 || mockResUpdateResume.statusCode === undefined, 'Resume update succeeds');
    assert(mockResUpdateResume.body.resume.title === 'Test Resume 1 - Updated', 'Title is updated');
    assert(mockResUpdateResume.body.resume.versionHistory.length === 1, 'Version history has 1 entry representing snapshot before update');
    assert(mockResUpdateResume.body.resume.versionHistory[0].title === 'Test Resume 1', 'Old title preserved in version history');
    
    versionId = mockResUpdateResume.body.resume.versionHistory[0]._id;

    // Clone Resume
    const mockResCloneResume = {
      status(code) { this.statusCode = code; return this; },
      json(data) { this.body = data; return this; }
    };

    await resumeController.cloneResume({
      user: { id: testUser._id.toString() },
      params: { id: resumeId.toString() }
    }, mockResCloneResume);

    assert(mockResCloneResume.statusCode === 201, 'Cloning resume succeeds');
    assert(mockResCloneResume.body.resume.title === 'Test Resume 1 - Updated (Clone)', 'Clone title matches copy convention');
    assert(mockResCloneResume.body.resume.versionHistory.length === 0, 'Cloned resume has fresh version history');
    clonedId = mockResCloneResume.body.resume._id;

    // Restore Version
    const mockResRestore = {
      status(code) { this.statusCode = code; return this; },
      json(data) { this.body = data; return this; }
    };

    await resumeController.restoreVersion({
      user: { id: testUser._id.toString() },
      params: { id: resumeId.toString(), versionId: versionId.toString() }
    }, mockResRestore);

    assert(mockResRestore.statusCode === 200 || mockResRestore.statusCode === undefined, 'Restoring version succeeds');
    assert(mockResRestore.body.resume.title === 'Test Resume 1', 'Reverted back to title: "Test Resume 1"');
    assert(mockResRestore.body.resume.versionHistory[0].title === 'Test Resume 1 - Updated', 'Previous active state pushed to history');

    // 4. AI Helper Tests
    console.log('\n--- Running AI Helper Tests ---');
    const summary = await aiHelper.generateSummary('React Native Developer', 'Redux, NativeWind', 3);
    assert(typeof summary === 'string' && summary.length > 20, 'generateSummary returns professional summary string');

    const enhanced = await aiHelper.enhanceExperience('built mobile resume editor app', 'Software Engineer');
    assert(enhanced.includes('•'), 'enhanceExperience returns bullet-pointed suggestions');

    const parsed = await aiHelper.parseResumeText('John Doe\njohn.doe@example.com\n555-0199\nReact Developer');
    assert(parsed.basicInfo.name === 'John Doe' || parsed.basicInfo.name.length > 0, 'parseResumeText extracts candidate name');

    // 5. PDF & Templates Compiler
    console.log('\n--- Running PDF Template Compilation Tests ---');
    const resumeDoc = await Resume.findById(resumeId);
    
    // HTML output
    const classicHtml = getHTMLTemplate(resumeDoc, 'classic');
    assert(classicHtml.includes('DOCTYPE html') && classicHtml.includes('test.seeker@example.com'), 'getHTMLTemplate creates valid HTML');

    const creativeHtml = getHTMLTemplate(resumeDoc, 'creative');
    assert(creativeHtml.includes('resume-container') && creativeHtml.includes('body-content'), 'Creative template renders wrappers');

    // ATS plain text output
    const atsText = getATSTextFormat(resumeDoc);
    assert(atsText.includes('WORK EXPERIENCE') && atsText.includes('EDUCATION'), 'getATSTextFormat generates plain-text layout');

    // Puppeteer compile verification
    console.log('Verifying Puppeteer compilation...');
    const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(classicHtml);
    const pdf = await page.pdf({ format: 'A4' });
    await browser.close();
    assert(pdf instanceof Buffer, 'Puppeteer successfully compiles HTML string to PDF buffer');

    // Cleanup
    console.log('\nCleaning up test data...');
    await User.deleteMany({ email: /test.*@example\.com/ });
    await Resume.deleteMany({ userId: testUser._id });
    await Resume.findByIdAndDelete(clonedId);

    console.log('\nALL BACKEND TESTS PASSED SUCCESSFULLY! ✅');
  } catch (err) {
    console.error('\nTEST RUN FAILURE: ❌');
    console.error(err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Database connection closed.');
  }
};

runTests();
