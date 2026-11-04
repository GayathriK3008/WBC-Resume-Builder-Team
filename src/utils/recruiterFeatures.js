export const APPLICATION_STATUSES = [
  'pending',
  'reviewed',
  'shortlisted',
  'interview',
  'offered',
  'rejected',
  'withdrawn',
  'hired',
];

const skillName = (skill) => {
  if (typeof skill === 'string') return skill.trim();
  if (skill && typeof skill.name === 'string') return skill.name.trim();
  return '';
};

const uniqueSkills = (skills = []) => {
  const seen = new Set();
  return skills
    .map(skillName)
    .filter((name) => {
      const normalized = name.toLowerCase();
      if (!name || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    });
};

export const createStageCounts = (rows = []) => {
  const stages = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  rows.forEach(({ _id, count }) => {
    if (Object.prototype.hasOwnProperty.call(stages, _id)) stages[_id] = count;
  });
  return stages;
};

export const calculateApplicationRate = (views, applicationsCount) => (
  views > 0 ? Number(((applicationsCount / views) * 100).toFixed(2)) : 0
);

export const calculateSkillMatch = (jobSkills = [], candidateSkills = []) => {
  const requiredSkills = uniqueSkills(jobSkills);
  const candidateSkillNames = new Set(uniqueSkills(candidateSkills).map((skill) => skill.toLowerCase()));
  const matchedSkills = requiredSkills.filter((skill) => candidateSkillNames.has(skill.toLowerCase()));
  const missingSkills = requiredSkills.filter((skill) => !candidateSkillNames.has(skill.toLowerCase()));

  return {
    score: requiredSkills.length ? Math.round((matchedSkills.length / requiredSkills.length) * 100) : 0,
    matchedSkills,
    missingSkills,
  };
};

export const getJobRecommendation = ({ views, applicationsCount, applicationRate }) => {
  if (views === 0) return 'Share this job posting to increase its visibility.';
  if (applicationsCount === 0) return 'Review the job title, description, and required skills to encourage applications.';
  if (applicationRate < 5) return 'Consider improving the job details or adjusting requirements to increase applications.';
  return 'The job is attracting applications. Review pipeline stages to decide on follow-up actions.';
};
