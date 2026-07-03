const { create } = require('zustand');
import api from '../services/api';

export const useResumeStore = create((set, get) => ({
  resumes: [],
  currentResume: null,
  versions: [],
  loading: false,
  error: null,

  // Fetch list of user resumes (excludes large version history objects for speed)
  fetchMyResumes: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/api/resumes');
      set({ resumes: response.data.resumes, loading: false });
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to load resumes';
      set({ error: errMsg, loading: false });
    }
  },

  // Fetch detailed resume by ID
  fetchResumeById: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/api/resumes/${id}`);
      set({ currentResume: response.data.resume, loading: false });
      return response.data.resume;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to load resume details';
      set({ error: errMsg, loading: false });
      return null;
    }
  },

  // Create new resume
  createNewResume: async (title, templateId, initialData = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/resumes', {
        title,
        templateId,
        ...initialData
      });
      const newResume = response.data.resume;
      set((state) => ({
        resumes: [newResume, ...state.resumes],
        currentResume: newResume,
        loading: false
      }));
      return newResume;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to create resume';
      set({ error: errMsg, loading: false });
      return null;
    }
  },

  // Update current resume
  updateCurrentResume: async (updatedFields) => {
    const { currentResume } = get();
    if (!currentResume) return false;

    set({ loading: true, error: null });
    try {
      const response = await api.put(`/api/resumes/${currentResume._id}`, updatedFields);
      set({ currentResume: response.data.resume, loading: false });
      // Update in resumes list as well
      get().fetchMyResumes();
      return true;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to save resume updates';
      set({ error: errMsg, loading: false });
      return false;
    }
  },

  // Delete resume
  deleteResume: async (id) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/api/resumes/${id}`);
      set((state) => ({
        resumes: state.resumes.filter((r) => r._id !== id),
        currentResume: state.currentResume?._id === id ? null : state.currentResume,
        loading: false
      }));
      return true;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to delete resume';
      set({ error: errMsg, loading: false });
      return false;
    }
  },

  // Clone resume
  cloneResume: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post(`/api/resumes/${id}/clone`);
      const cloned = response.data.resume;
      set((state) => ({
        resumes: [cloned, ...state.resumes],
        loading: false
      }));
      return true;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to clone resume';
      set({ error: errMsg, loading: false });
      return false;
    }
  },

  // Fetch older version snapshots
  fetchVersionHistory: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/api/resumes/${id}/versions`);
      set({ versions: response.data.versions, loading: false });
      return response.data.versions;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to load version history';
      set({ error: errMsg, loading: false });
      return [];
    }
  },

  // Revert active state to a past version
  restoreVersion: async (resumeId, versionId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post(`/api/resumes/${resumeId}/versions/${versionId}/restore`);
      set({ currentResume: response.data.resume, loading: false });
      get().fetchVersionHistory(resumeId);
      get().fetchMyResumes();
      return true;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to restore selected version';
      set({ error: errMsg, loading: false });
      return false;
    }
  },

  // AI assistant: Generate professional summary
  generateAISummary: async (title, skills, experienceYears) => {
    try {
      const response = await api.post('/api/ai/summary', { title, skills, experienceYears });
      return response.data.summary;
    } catch (err) {
      console.error('AI Summary generation error:', err);
      return '';
    }
  },

  // AI assistant: Enhance experience bullet points
  enhanceAIExperience: async (description, position) => {
    try {
      const response = await api.post('/api/ai/enhance', { description, position });
      return response.data.enhanced;
    } catch (err) {
      console.error('AI Experience enhancement error:', err);
      return description;
    }
  },

  // AI assistant: Parse pasted resume text
  parseResumeText: async (rawText) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/ai/parse', { rawText });
      set({ loading: false });
      return response.data.resumeData;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to parse resume text';
      set({ error: errMsg, loading: false });
      return null;
    }
  },

  // AI assistant: Parse uploaded file (PDF, DOCX, Images, etc.)
  parseResumeFile: async (fileUri, fileName, fileMimeType) => {
    set({ loading: true, error: null });
    try {
      const formData = new FormData();
      formData.append('resume', {
        uri: fileUri,
        name: fileName || 'resume.pdf',
        type: fileMimeType || 'application/pdf',
      });

      console.log('[parseResumeFile] Uploading:', { fileName, fileMimeType, fileUri: fileUri.substring(0, 50) });
      
      const response = await api.post('/api/ai/parse', formData);
      
      console.log('[parseResumeFile] Success:', response.status, response.data.success);
      set({ loading: false });
      return response.data.resumeData;
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      const status = err.response?.status;
      const fullError = `Status: ${status}, Message: ${serverMsg || err.message}`;
      console.error('[parseResumeFile] Error:', fullError, JSON.stringify(err.response?.data || {}));
      const errMsg = serverMsg || 'Failed to parse resume file';
      set({ error: errMsg, loading: false });
      return null;
    }
  },

  // AI assistant: Parse multiple uploaded files in a single request (PDF, Images, etc.)
  parseResumeFiles: async (files) => {
    set({ loading: true, error: null });
    try {
      const formData = new FormData();
      
      files.forEach((file, index) => {
        formData.append('resumes', {
          uri: file.uri,
          name: file.name || `resume_${index + 1}.pdf`,
          type: file.mimeType || 'application/pdf',
        });
      });

      console.log(`[parseResumeFiles] Uploading ${files.length} files:`, files.map(f => f.name).join(', '));
      
      const response = await api.post('/api/ai/parse-multiple', formData);
      
      console.log('[parseResumeFiles] Success:', response.status, response.data.success);
      set({ loading: false });
      return response.data.resumeData;
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      const status = err.response?.status;
      const fullError = `Status: ${status}, Message: ${serverMsg || err.message}`;
      console.error('[parseResumeFiles] Error:', fullError, JSON.stringify(err.response?.data || {}));
      const errMsg = serverMsg || 'Failed to parse resume files';
      set({ error: errMsg, loading: false });
      return null;
    }
  },

  clearError: () => set({ error: null })
}));
