import { create } from 'zustand';
import api from '../services/api';

const normalizeJobData = (job = {}) => {
  if (!job || typeof job !== 'object') return {};

  const normalized = { ...job };

  if (!normalized.status) normalized.status = 'draft';
  if (!normalized.jobType) normalized.jobType = 'Full Time';
  if (!normalized.location) normalized.location = 'Remote';
  if (normalized.views === undefined) normalized.views = 0;
  if (normalized.applicationsCount === undefined) normalized.applicationsCount = 0;

  return normalized;
};

export const useRecruiterStore = create((set, get) => ({
  myJobs: [],
  jobApplications: [],
  currentJob: null,
  pipelineSummary: null,
  candidateMatches: [],
  jobInsights: null,
  communicationTemplates: [],
  loading: false,
  error: null,

  createJob: async (jobData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/jobs', jobData);
      const job = normalizeJobData(response.data?.job || response.data);
      set({ myJobs: [job, ...get().myJobs], loading: false });
      return { success: true, job };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to create job';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  getMyJobs: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/api/jobs/my-jobs', { params });
      const jobs = Array.isArray(response.data?.jobs) ? response.data.jobs.map(normalizeJobData) : [];
      set({ myJobs: jobs, loading: false });
      return { success: true, jobs };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch your jobs';
      set({ error: errMsg, loading: false, myJobs: [] });
      return { success: false, error: errMsg };
    }
  },

  updateJob: async (jobId, jobData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/api/jobs/${jobId}`, jobData);
      const job = normalizeJobData(response.data?.job || response.data);

      set({
        myJobs: get().myJobs.map(j => (j._id === jobId ? job : normalizeJobData(j))),
        currentJob: job,
        loading: false,
      });

      return { success: true, job };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update job';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  deleteJob: async (jobId) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/api/jobs/${jobId}`);

      set({
        myJobs: get().myJobs.filter(j => j._id !== jobId),
        loading: false,
      });

      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to delete job';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  getJobApplications: async (jobId, params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/api/applications/job/${jobId}`, { params });
      const applications = Array.isArray(response.data?.applications) ? response.data.applications : [];
      set({ jobApplications: applications, loading: false });
      return {
        success: true,
        applications,
        page: response.data?.page || 1,
        pages: response.data?.pages || 1,
        total: response.data?.total ?? applications.length,
      };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch job applications';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  getRecruiterApplications: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/api/applications/recruiter', { params });
      const applications = Array.isArray(response.data?.applications) ? response.data.applications : [];
      set({ jobApplications: applications, loading: false });
      return {
        success: true,
        applications,
        page: response.data?.page || 1,
        pages: response.data?.pages || 1,
        total: response.data?.total ?? applications.length,
      };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch applications';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  getRecruiterPipeline: async (params = {}) => {
    try {
      const response = await api.get('/api/applications/recruiter/pipeline', { params });
      set({ pipelineSummary: response.data });
      return { success: true, ...response.data };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch pipeline summary';
      return { success: false, error: errMsg };
    }
  },

  compareApplications: async (applicationIds) => {
    try {
      const response = await api.post('/api/applications/compare', { applicationIds });
      return { success: true, applications: response.data?.applications || [] };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to compare candidates';
      return { success: false, error: errMsg };
    }
  },

  getJobMatches: async (jobId, params = {}) => {
    try {
      const response = await api.get(`/api/jobs/${jobId}/matches`, { params });
      const matches = Array.isArray(response.data?.matches) ? response.data.matches : [];
      set({ candidateMatches: matches });
      return { success: true, matches, page: response.data?.page || 1, pages: response.data?.pages || 1 };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch candidate matches';
      return { success: false, error: errMsg };
    }
  },

  getJobInsights: async (jobId, params = {}) => {
    try {
      const response = await api.get(`/api/jobs/${jobId}/insights`, { params });
      set({ jobInsights: response.data?.insights || null });
      return { success: true, insights: response.data?.insights };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch job insights';
      return { success: false, error: errMsg };
    }
  },

  getCommunicationTemplates: async () => {
    try {
      const response = await api.get('/api/communication-templates');
      const templates = Array.isArray(response.data?.templates) ? response.data.templates : [];
      set({ communicationTemplates: templates });
      return { success: true, templates };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch communication templates';
      return { success: false, error: errMsg };
    }
  },

  createCommunicationTemplate: async (template) => {
    try {
      const response = await api.post('/api/communication-templates', template);
      const savedTemplate = response.data?.template || response.data;
      set({ communicationTemplates: [savedTemplate, ...get().communicationTemplates] });
      return { success: true, template: savedTemplate };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to save communication template';
      return { success: false, error: errMsg };
    }
  },

  updateCommunicationTemplate: async (templateId, template) => {
    try {
      const response = await api.put(`/api/communication-templates/${templateId}`, template);
      const savedTemplate = response.data?.template || response.data;
      set({
        communicationTemplates: get().communicationTemplates.map((item) =>
          item._id === templateId ? savedTemplate : item
        ),
      });
      return { success: true, template: savedTemplate };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update communication template';
      return { success: false, error: errMsg };
    }
  },

  deleteCommunicationTemplate: async (templateId) => {
    try {
      await api.delete(`/api/communication-templates/${templateId}`);
      set({ communicationTemplates: get().communicationTemplates.filter((item) => item._id !== templateId) });
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to delete communication template';
      return { success: false, error: errMsg };
    }
  },

  sendRecruiterCommunication: async (message) => {
    try {
      const response = await api.post('/api/communication-templates/send', message);
      return { success: true, ...response.data };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to send candidate communication';
      return { success: false, error: errMsg };
    }
  },

  getRecruiterInterviews: async (params = {}) => {
    try {
      const response = await api.get('/api/interviews/recruiter', { params });
      return { success: true, interviews: response.data?.interviews || [] };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch interviews';
      return { success: false, error: errMsg };
    }
  },

  scheduleInterview: async (interviewData) => {
    try {
      const response = await api.post('/api/interviews', interviewData);
      return { success: true, interview: response.data?.interview || response.data };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to schedule interview';
      return { success: false, error: errMsg };
    }
  },

  updateApplicationStatus: async (applicationId, status, notes = '') => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/api/applications/${applicationId}/status`, { status, notes });
      const application = response.data?.application || response.data;

      set({
        jobApplications: get().jobApplications.map(app =>
          app._id === applicationId ? application : app
        ),
        loading: false,
      });

      return { success: true, application };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update application status';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  clearError: () => set({ error: null }),
}));