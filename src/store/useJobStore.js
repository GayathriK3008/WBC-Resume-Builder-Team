import { create } from 'zustand';
import api from '../services/api';

export const useJobStore = create((set, get) => ({
  jobs: [],
  featuredJobs: [],
  savedJobs: [],
  myApplications: [],
  appliedJobIds: [],
  currentJob: null,
  loading: false,
  error: null,

  // ─── Get Jobs ─────────────────────────────────────────────────────────────
  getJobs: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/api/jobs', { params });
      const { jobs } = response.data;
      set({ jobs, loading: false });
      return { success: true, jobs };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch jobs';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Get Featured Jobs ────────────────────────────────────────────────────
  getFeaturedJobs: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/api/jobs/featured');
      const { jobs } = response.data;
      set({ featuredJobs: jobs, loading: false });
      return { success: true, jobs };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch featured jobs';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Get Job by ID ───────────────────────────────────────────────────────
  getJobById: async (jobId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/api/jobs/${jobId}`);
      const { job } = response.data;
      set({ currentJob: job, loading: false });
      return { success: true, job };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch job details';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Get Similar Jobs ────────────────────────────────────────────────────
  getSimilarJobs: async (jobId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/api/jobs/${jobId}/similar`);
      const { jobs } = response.data;
      set({ loading: false });
      return { success: true, jobs };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch similar jobs';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Apply to Job ─────────────────────────────────────────────────────────
  applyToJob: async (jobData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/applications', jobData);
      const { application } = response.data;
      set({
        appliedJobIds: [...get().appliedJobIds, jobData.jobId],
        loading: false,
      });
      return { success: true, application };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to apply to job';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Get My Applications ───────────────────────────────────────────────────
  getMyApplications: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/api/applications/my-applications', { params });
      const { applications } = response.data;
      const ids = applications.map(app => app.jobId?._id || app.jobId);
      set({ myApplications: applications, appliedJobIds: ids, loading: false });
      return { success: true, applications };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch applications';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Save/Unsave Job ─────────────────────────────────────────────────────
  saveJob: async (jobId, notes = '') => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/applications/save-job', { jobId, notes });
      const { saved, savedJob } = response.data;
      
      if (saved) {
        set({ savedJobs: [...get().savedJobs, savedJob], loading: false });
      } else {
        set({ savedJobs: get().savedJobs.filter(sj => sj.jobId !== jobId), loading: false });
      }
      
      return { success: true, saved };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to save job';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Get Saved Jobs ───────────────────────────────────────────────────────
  getSavedJobs: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/api/applications/saved-jobs');
      const { savedJobs } = response.data;
      set({ savedJobs, loading: false });
      return { success: true, savedJobs };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch saved jobs';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Withdraw Application ─────────────────────────────────────────────────
  withdrawApplication: async (applicationId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/api/applications/${applicationId}/withdraw`);
      const { application } = response.data;
      
      set({
        myApplications: get().myApplications.map(app =>
          app._id === applicationId ? application : app
        ),
        loading: false
      });
      
      return { success: true, application };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to withdraw application';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Fetch Applied Job IDs ─────────────────────────────────────────────────
  fetchAppliedJobIds: async () => {
    try {
      const response = await api.get('/api/applications/my-applications');
      const { applications } = response.data;
      const ids = applications.map(app => app.jobId?._id || app.jobId);
      set({ appliedJobIds: ids });
      return ids;
    } catch {
      return [];
    }
  },

  // ─── Clear Error ─────────────────────────────────────────────────────────
  clearError: () => set({ error: null }),
}));