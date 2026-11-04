export type JobPostingFormData = {
  title: string;
  description: string;
  requirements: string;
  responsibilities: string;
  benefits: string;
  location: string;
  salaryMin: string;
  salaryMax: string;
  applicationDeadline?: string;
};

export function validateJobPosting(form: JobPostingFormData) {
  const requiredFields: Array<[keyof JobPostingFormData, string]> = [
    ['title', 'Job title'],
    ['location', 'Location'],
    ['description', 'Description'],
    ['requirements', 'Requirements'],
    ['responsibilities', 'Responsibilities'],
  ];

  const missingField = requiredFields.find(([field]) => !String(form[field] || '').trim());
  if (missingField) return `${missingField[1]} is required.`;

  if (form.title.trim().length < 3) return 'Job title must be at least 3 characters.';
  if (form.description.trim().length < 30) return 'Description must be at least 30 characters.';

  const salaryMin = form.salaryMin.trim() ? Number(form.salaryMin) : 0;
  const salaryMax = form.salaryMax.trim() ? Number(form.salaryMax) : 0;
  if (!Number.isFinite(salaryMin) || !Number.isFinite(salaryMax)) return 'Enter a valid salary amount.';
  if (salaryMin < 0 || salaryMax < 0) return 'Salary amounts cannot be negative.';
  if (salaryMax > 0 && salaryMin > salaryMax) return 'Maximum salary must be greater than or equal to minimum salary.';

  if (form.applicationDeadline?.trim()) {
    const deadlineValue = form.applicationDeadline.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadlineValue)) {
      return 'Deadline must use YYYY-MM-DD format.';
    }

    const [year, month, day] = deadlineValue.split('-').map(Number);
    const deadline = new Date(year, month - 1, day, 23, 59, 59);
    if (
      Number.isNaN(deadline.getTime()) ||
      deadline.getFullYear() !== year ||
      deadline.getMonth() !== month - 1 ||
      deadline.getDate() !== day
    ) {
      return 'Enter a valid application deadline.';
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (deadline < today) return 'Application deadline cannot be in the past.';
  }

  return null;
}

export function parseJobSkills(value: string) {
  return [...new Set(value.split(',').map((skill) => skill.trim()).filter(Boolean))];
}
