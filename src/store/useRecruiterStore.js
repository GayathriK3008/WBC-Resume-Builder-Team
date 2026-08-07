import { create } from 'zustand';
import api from '../services/api';

export const useRecruiterStore = create((set, get) => ({
  myJobs: [],
  jobApplications: [],
  currentJob: null,
  loading: false,
  error: null,

  // ─── Create Job ───────────────────────────────────────────────────────────
  createJob: async (jobData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/jobs', jobData);
      const { job } = response.data;
      set({ myJobs: [job, ...get().myJobs], loading: false });
      return { success: true, job };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to create job';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Get My Jobs ─────────────────────────────────────────────────────────
  getMyJobs: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/api/jobs/my-jobs', { params });
      const jobs = response.data.jobs || [];
      set({ myJobs: jobs, loading: false });
      return { success: true, jobs };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch your jobs';
      set({ error: errMsg, loading: false, myJobs: [] });
      return { success: false, error: errMsg };
    }
  },

  // ─── Update Job ─────────────────────────────────────────────────────────
  updateJob: async (jobId, jobData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/api/jobs/${jobId}`, jobData);
      const { job } = response.data;
      
      set({
        myJobs: get().myJobs.map(j => j._id === jobId ? job : j),
        currentJob: job,
        loading: false
      });
      
      return { success: true, job };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update job';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Delete Job ─────────────────────────────────────────────────────────
  deleteJob: async (jobId) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/api/jobs/${jobId}`);
      
      set({
        myJobs: get().myJobs.filter(j => j._id !== jobId),
        loading: false
      });
      
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to delete job';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Get Job Applications ───────────────────────────────────────────────
  getJobApplications: async (jobId, params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/api/applications/job/${jobId}`, { params });
      const { applications } = response.data;
      set({ jobApplications: applications, loading: false });
      return { success: true, applications };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch job applications';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Get All Recruiter Applications ──────────────────────────────────────
  getRecruiterApplications: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/api/applications/recruiter', { params });
      const { applications } = response.data;
      set({ jobApplications: applications, loading: false });
      return { success: true, applications };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to fetch applications';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Update Application Status ───────────────────────────────────────────
  updateApplicationStatus: async (applicationId, status, notes = '') => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/api/applications/${applicationId}/status`, { status, notes });
      const { application } = response.data;
      
      set({
        jobApplications: get().jobApplications.map(app =>
          app._id === applicationId ? application : app
        ),
        loading: false
      });
      
      return { success: true, application };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update application status';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Clear Error ─────────────────────────────────────────────────────────
  clearError: () => set({ error: null }),
}));