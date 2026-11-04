export type RecruiterApplication = {
  status?: string;
  jobId?: {
    skills?: unknown;
    requirements?: unknown;
  } | string;
  applicantId?: {
    jobSeekerProfile?: {
      skills?: unknown;
    };
  };
};

const normalizeSkill = (value: unknown) => {
  if (typeof value === 'string') return value.trim().toLowerCase();
  if (value && typeof value === 'object') {
    const skill = value as { name?: unknown; skill?: unknown };
    if (typeof skill.name === 'string') return skill.name.trim().toLowerCase();
    if (typeof skill.skill === 'string') return skill.skill.trim().toLowerCase();
  }
  return '';
};

const getSkills = (value: unknown) => {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map(normalizeSkill).filter(Boolean))];
};

export function getCandidateMatch(application: RecruiterApplication) {
  const job = application.jobId && typeof application.jobId === 'object' ? application.jobId : null;
  const requiredSkills = getSkills(job?.skills);
  const candidateSkills = getSkills(application.applicantId?.jobSeekerProfile?.skills);

  if (!requiredSkills.length || !candidateSkills.length) {
    return { score: null, matchedSkills: [], missingSkills: requiredSkills };
  }

  const candidateSkillSet = new Set(candidateSkills);
  const matchedSkills = requiredSkills.filter((skill) => candidateSkillSet.has(skill));
  const missingSkills = requiredSkills.filter((skill) => !candidateSkillSet.has(skill));

  return {
    score: Math.round((matchedSkills.length / requiredSkills.length) * 100),
    matchedSkills,
    missingSkills,
  };
}

export function getPipelineCounts(applications: RecruiterApplication[]) {
  return applications.reduce<Record<string, number>>((counts, application) => {
    const status = String(application.status || 'pending').trim().toLowerCase().replace(/[\s-]+/g, '_');
    counts[status] = (counts[status] || 0) + 1;
    counts.total = (counts.total || 0) + 1;
    return counts;
  }, {});
}

export function getJobPerformanceInsight(views = 0, applications = 0) {
  const applicationRate = views > 0 ? Math.round((applications / views) * 100) : 0;
  let recommendation: string;

  if (views === 0) {
    recommendation = 'Share this posting to attract its first views.';
  } else if (applications === 0) {
    recommendation = 'Review the job title and requirements to encourage applications.';
  } else if (applicationRate < 2) {
    recommendation = 'Consider clarifying the role details to improve application conversion.';
  } else {
    recommendation = 'This posting is converting views into applications.';
  }

  return { applicationRate, recommendation };
}

export function getOutreachTemplate(status: string, candidateName: string, jobTitle: string) {
  const name = candidateName || 'Candidate';
  const role = jobTitle || 'the role';
  const templates: Record<string, { subject: string; body: string }> = {
    interview: {
      subject: `Interview invitation: ${role}`,
      body: `Hi ${name},\n\nWe would like to invite you to interview for ${role}. Please reply with your availability so we can coordinate a suitable time.\n\nBest,\nRecruiting Team`,
    },
    shortlisted: {
      subject: `Application update: ${role}`,
      body: `Hi ${name},\n\nThank you for applying for ${role}. We are pleased to let you know that your application has been shortlisted. We will be in touch with next steps.\n\nBest,\nRecruiting Team`,
    },
    rejected: {
      subject: `Application update: ${role}`,
      body: `Hi ${name},\n\nThank you for your interest in ${role} and for taking the time to apply. We will not be moving forward with your application at this time. We wish you success in your search.\n\nBest,\nRecruiting Team`,
    },
    offered: {
      subject: `Selection update: ${role}`,
      body: `Hi ${name},\n\nWe are pleased to let you know that you have been selected for ${role}. Please reply so we can discuss the next steps.\n\nBest,\nRecruiting Team`,
    },
    default: {
      subject: `Application update: ${role}`,
      body: `Hi ${name},\n\nThank you for your interest in ${role}. We are reviewing your application and will share an update as soon as possible.\n\nBest,\nRecruiting Team`,
    },
  };

  return templates[status] || templates.default;
}
