import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Resume from '../src/models/Resume.js';
import resumeRouter from '../src/routes/resume.js';

test('Resume model instantiates correctly with all required and optional fields', () => {
  const dummyUserId = new mongoose.Types.ObjectId();
  const sampleData = {
    userId: dummyUserId,
    templateId: 'modern',
    personalInfo: {
      fullName: 'Abineyathii S',
      email: 'abineyathii@example.com',
      phone: '+91 9876543210',
      location: 'Chennai, India',
      summary: 'Full Stack Engineer specializing in React Native and Node.js',
      profilePic: 'https://example.com/photo.jpg',
    },
    education: [
      {
        school: 'Anna University',
        degree: 'B.E. Computer Science',
        fieldOfStudy: 'Software Engineering',
        startDate: '2020',
        endDate: '2024',
        grade: '8.9 CGPA',
        description: 'First Class with Distinction',
      },
    ],
    experience: [
      {
        company: 'Tech Solutions Inc',
        position: 'Frontend Developer Intern',
        location: 'Chennai',
        startDate: '2024-01',
        endDate: '2024-06',
        isCurrent: false,
        description: 'Built performant React Native applications',
      },
    ],
    skills: [
      { name: 'JavaScript', level: 'Expert' },
      { name: 'React Native', level: 'Expert' },
      { name: 'Node.js', level: 'Advanced' },
    ],
    projects: [
      {
        name: 'WBC Resume Builder',
        description: 'AI resume builder and job portal application',
        role: 'Full Stack Engineer',
        link: 'https://github.com/krishnaraj-fsd/WBC-resume-builder',
        technologies: 'Node.js, Express, MongoDB, React Native',
      },
    ],
    certifications: [
      {
        name: 'AWS Certified Cloud Practitioner',
        issuer: 'AWS',
        date: '2024',
        link: 'https://aws.amazon.com',
      },
    ],
    languages: [
      { name: 'English', proficiency: 'Fluent' },
      { name: 'Tamil', proficiency: 'Native' },
    ],
    links: {
      linkedin: 'https://linkedin.com/in/abineyathii',
      github: 'https://github.com/abineyathii',
      portfolio: 'https://abineyathii.dev',
    },
  };

  const resume = new Resume(sampleData);
  const validationError = resume.validateSync();
  assert.equal(validationError, undefined, 'Resume validation should succeed without errors');

  // Verify all fields
  assert.equal(resume.userId.toString(), dummyUserId.toString());
  assert.equal(resume.templateId, 'modern');
  assert.equal(resume.personalInfo.fullName, 'Abineyathii S');
  assert.equal(resume.personalInfo.email, 'abineyathii@example.com');
  assert.equal(resume.personalInfo.phone, '+91 9876543210');
  assert.equal(resume.personalInfo.location, 'Chennai, India');
  assert.equal(resume.personalInfo.summary, 'Full Stack Engineer specializing in React Native and Node.js');
  assert.equal(resume.personalInfo.profilePic, 'https://example.com/photo.jpg');

  assert.equal(resume.education.length, 1);
  assert.equal(resume.education[0].school, 'Anna University');
  assert.equal(resume.education[0].degree, 'B.E. Computer Science');

  assert.equal(resume.experience.length, 1);
  assert.equal(resume.experience[0].company, 'Tech Solutions Inc');
  assert.equal(resume.experience[0].position, 'Frontend Developer Intern');

  assert.equal(resume.skills.length, 3);
  assert.equal(resume.skills[0].name, 'JavaScript');

  assert.equal(resume.projects.length, 1);
  assert.equal(resume.projects[0].name, 'WBC Resume Builder');

  assert.equal(resume.certifications.length, 1);
  assert.equal(resume.certifications[0].name, 'AWS Certified Cloud Practitioner');

  assert.equal(resume.languages.length, 2);
  assert.equal(resume.languages[0].name, 'English');
  assert.equal(resume.languages[1].name, 'Tamil');

  assert.equal(resume.links.linkedin, 'https://linkedin.com/in/abineyathii');
  assert.equal(resume.links.github, 'https://github.com/abineyathii');
  assert.equal(resume.links.portfolio, 'https://abineyathii.dev');
});

test('Resume model requires userId', () => {
  const resume = new Resume({
    templateId: 'classic',
    personalInfo: { fullName: 'No User' },
  });
  const error = resume.validateSync();
  assert.notEqual(error, undefined);
  assert.ok(error.errors.userId, 'userId should be required');
});

test('Resume model synchronizes personalInfo and basicInfo for backward compatibility', async () => {
  const dummyUserId = new mongoose.Types.ObjectId();
  const resume = new Resume({
    userId: dummyUserId,
    personalInfo: {
      fullName: 'Sync Tester',
      email: 'sync@example.com',
      phone: '111-222-3333',
      location: 'Bangalore',
      summary: 'Sync summary',
    },
    links: {
      portfolio: 'https://sync.dev',
    },
  });

  await resume.validate();
  assert.equal(resume.basicInfo.name, 'Sync Tester');
  assert.equal(resume.basicInfo.email, 'sync@example.com');
  assert.equal(resume.basicInfo.phone, '111-222-3333');
  assert.equal(resume.basicInfo.location, 'Bangalore');
  assert.equal(resume.basicInfo.summary, 'Sync summary');
  assert.equal(resume.basicInfo.website, 'https://sync.dev');
});

test('Resume routes include all 5 required CRUD endpoints', () => {
  const routes = resumeRouter.stack
    .filter((layer) => layer.route)
    .map((layer) => ({
      path: layer.route.path,
      methods: Object.keys(layer.route.methods),
    }));

  const paths = routes.map((r) => r.path);
  
  // POST /api/resumes & GET /api/resumes
  assert.ok(paths.includes('/'), 'Route / should exist');
  const rootRoute = routes.find((r) => r.path === '/');
  assert.ok(rootRoute.methods.includes('post'), 'POST / should be registered');
  assert.ok(rootRoute.methods.includes('get'), 'GET / should be registered');

  // GET /api/resumes/user/:userId
  assert.ok(paths.includes('/user/:userId'), 'Route /user/:userId should exist');
  const userRoute = routes.find((r) => r.path === '/user/:userId');
  assert.ok(userRoute.methods.includes('get'), 'GET /user/:userId should be registered');

  // GET, PUT, DELETE /api/resumes/:id
  assert.ok(paths.includes('/:id'), 'Route /:id should exist');
  const idRoute = routes.find((r) => r.path === '/:id');
  assert.ok(idRoute.methods.includes('get'), 'GET /:id should be registered');
  assert.ok(idRoute.methods.includes('put'), 'PUT /:id should be registered');
  assert.ok(idRoute.methods.includes('delete'), 'DELETE /:id should be registered');
});

test('Controller returns 400 for invalid ObjectId on getResumeById, getResumesByUserId, updateResume, deleteResume', async () => {
  const { getResumeById, getResumesByUserId, updateResume, deleteResume } = await import('../src/controllers/resumeController.js');

  const mockRes = () => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        this.body = data;
        return this;
      },
    };
    return res;
  };

  // 1. getResumeById
  const res1 = mockRes();
  await getResumeById({ params: { id: 'invalid-id' }, user: { id: '123' } }, res1);
  assert.equal(res1.statusCode, 400);
  assert.equal(res1.body.success, false);

  // 2. getResumesByUserId
  const res2 = mockRes();
  await getResumesByUserId({ params: { userId: 'invalid-id' }, user: { id: '123' } }, res2);
  assert.equal(res2.statusCode, 400);
  assert.equal(res2.body.success, false);

  // 3. updateResume
  const res3 = mockRes();
  await updateResume({ params: { id: 'invalid-id' }, user: { id: '123' }, body: {} }, res3);
  assert.equal(res3.statusCode, 400);
  assert.equal(res3.body.success, false);

  // 4. deleteResume
  const res4 = mockRes();
  await deleteResume({ params: { id: 'invalid-id' }, user: { id: '123' } }, res4);
  assert.equal(res4.statusCode, 400);
  assert.equal(res4.body.success, false);
});

test('getResumesByUserId returns 403 when user is not authorized', async () => {
  const { getResumesByUserId } = await import('../src/controllers/resumeController.js');

  const mockRes = () => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        this.body = data;
        return this;
      },
    };
    return res;
  };

  const userA = new mongoose.Types.ObjectId().toString();
  const userB = new mongoose.Types.ObjectId().toString();

  const res = mockRes();
  await getResumesByUserId(
    {
      params: { userId: userB },
      user: { id: userA, role: 'job_seeker' },
    },
    res
  );

  assert.equal(res.statusCode, 403);
  assert.equal(res.body.success, false);
  assert.match(res.body.message, /Not authorized/);
});
