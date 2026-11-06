import { create } from 'zustand';
import api from '../services/api';
import { getItem, setItem, removeItem } from '../utils/storage';

const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'auth_user',
};

const getOtpSendErrorMessage = (err) => {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.request) {
    return `Cannot reach the server at ${api.defaults.baseURL}. Make sure the backend is running on port 5000 and your phone and computer are on the same Wi-Fi.`;
  }
  return 'Failed to send OTP. Please try again.';
};

export const useAuthStore = create((set, get) => ({
  token: null,
  user: null,
  loading: false,
  error: null,
  email: null,
  isInitialized: false,

  initializeAuth: async () => {
    try {
      console.warn('[AUTH INIT] Starting auth initialization...');
      const [token, user] = await Promise.all([
        getItem(STORAGE_KEYS.TOKEN),
        getItem(STORAGE_KEYS.USER),
      ]);
      
      console.warn('[AUTH INIT] Token loaded:', !!token);
      console.warn('[AUTH INIT] User loaded:', !!user);
      
      if (token) {
        let parsedUser = null;
        if (user) {
          try {
            parsedUser = JSON.parse(user);
          } catch (parseErr) {
            console.error('[AUTH INIT] Failed to parse user JSON:', parseErr);
          }
        }
        set({ 
          token, 
          user: parsedUser,
          isInitialized: true 
        });
        console.warn('[AUTH INIT] Auth state restored successfully');
      } else {
        set({ isInitialized: true });
        console.warn('[AUTH INIT] No stored auth found');
      }
    } catch (err) {
      console.error('[AUTH INIT] Failed to initialize auth:', err);
      console.error('[AUTH INIT] Error name:', err.name);
      console.error('[AUTH INIT] Error message:', err.message);
      set({ isInitialized: true });
    }
  },

  setAuthData: async (token, user) => {
    try {
      console.log('Saving auth data:', { token: !!token, user: !!user });
      await Promise.all([
        setItem(STORAGE_KEYS.TOKEN, token),
        setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
      ]);
      set({ token, user });
      console.log('Auth data saved successfully');
    } catch (err) {
      console.error('Failed to save auth data:', err);
      set({ token, user });
    }
  },

  clearAuthData: async () => {
    try {
      await Promise.all([
        removeItem(STORAGE_KEYS.TOKEN),
        removeItem(STORAGE_KEYS.USER),
      ]);
      set({ token: null, user: null, email: null });
    } catch (err) {
      console.error('Failed to clear auth data:', err);
      set({ token: null, user: null, email: null });
    }
  },

  // ─── Profile Update ─────────────────────────────────────────────────────────
  updateProfile: async (data) => {
    set({ loading: true, error: null });
    try {
      console.warn('[PROFILE] Updating profile...', data);
      const response = await api.put('/api/profile', data);
      const { user } = response.data;
      
      // Update stored user data
      const currentUser = get().user;
      const updatedUser = { ...currentUser, ...user };
      
      await setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      set({ user: updatedUser, loading: false });
      
      console.warn('[PROFILE] Profile updated successfully');
      return { success: true, user: updatedUser };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update profile';
      console.error('[PROFILE] Update failed:', errMsg);
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Job Seeker Profile Update ─────────────────────────────────────────────
  updateJobSeekerProfile: async (data) => {
    set({ loading: true, error: null });
    try {
      console.warn('[JOB SEEKER PROFILE] Updating profile...', data);
      const response = await api.put('/api/profile/job-seeker', data);
      const { user } = response.data;
      
      const currentUser = get().user;
      const updatedUser = { ...currentUser, ...user };
      
      await setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      set({ user: updatedUser, loading: false });
      
      console.warn('[JOB SEEKER PROFILE] Profile updated successfully');
      return { success: true, user: updatedUser };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update job seeker profile';
      console.error('[JOB SEEKER PROFILE] Update failed:', errMsg);
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Recruiter Profile Update ─────────────────────────────────────────────
  updateRecruiterProfile: async (data) => {
    set({ loading: true, error: null });
    try {
      console.warn('[RECRUITER PROFILE] Updating profile...', data);
      const response = await api.put('/api/profile/recruiter', data);
      const { user } = response.data;
      
      const currentUser = get().user;
      const updatedUser = { ...currentUser, ...user };
      
      await setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      set({ user: updatedUser, loading: false });
      
      console.warn('[RECRUITER PROFILE] Profile updated successfully');
      return { success: true, user: updatedUser };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to update recruiter profile';
      console.error('[RECRUITER PROFILE] Update failed:', errMsg);
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Avatar Upload ──────────────────────────────────────────────────────────
  uploadAvatar: async (imageUri) => {
    set({ loading: true, error: null });
    try {
      console.warn('[AVATAR] Uploading avatar...');
      
      const formData = new FormData();
      const filename = imageUri.split('/').pop() || 'avatar.jpg';
      const ext = filename.split('.').pop()?.toLowerCase() || 'jpg';
      const mimeType = ext === 'png' ? 'image/png' : ext === 'gif' ? 'image/gif' : 'image/jpeg';
      
      formData.append('avatar', {
        uri: imageUri,
        name: filename,
        type: mimeType,
      });

      const response = await api.post('/api/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const { user } = response.data;
      const currentUser = get().user;
      const updatedUser = { ...currentUser, ...user };
      
      await setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      set({ user: updatedUser, loading: false });
      
      console.warn('[AVATAR] Avatar uploaded successfully');
      return { success: true, user: updatedUser };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to upload avatar';
      console.error('[AVATAR] Upload failed:', errMsg);
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // ─── Avatar Delete ──────────────────────────────────────────────────────────
  deleteAvatar: async () => {
    set({ loading: true, error: null });
    try {
      console.warn('[AVATAR] Deleting avatar...');
      const response = await api.delete('/api/profile/avatar');
      const { user } = response.data;
      
      const currentUser = get().user;
      const updatedUser = { ...currentUser, ...user };
      
      await setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      set({ user: updatedUser, loading: false });
      
      console.warn('[AVATAR] Avatar deleted successfully');
      return { success: true, user: updatedUser };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to delete avatar';
      console.error('[AVATAR] Delete failed:', errMsg);
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  sendOtpForLogin: async (email) => {
    set({ loading: true, error: null });
    try {
      console.warn('[SEND OTP LOGIN] Sending OTP for login...');
      console.warn('[SEND OTP LOGIN] Email:', email);
      
      const response = await api.post('/api/auth/send-otp-login', { email });
      
      console.warn('[SEND OTP LOGIN] API Response:', JSON.stringify(response.data));
      
      set({ email, loading: false });
      return { success: true, expiresIn: response.data.expiresIn };
    } catch (err) {
      console.error('[SEND OTP LOGIN] Error:', err);
      console.error('[SEND OTP LOGIN] Error message:', err.message);
      if (err.response) {
        console.error('[SEND OTP LOGIN] Response data:', JSON.stringify(err.response.data));
      } else if (err.request) {
        console.error('[SEND OTP LOGIN] No response from API server:', api.defaults.baseURL);
      }
      const errMsg = getOtpSendErrorMessage(err);
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  sendOtp: async (email, name, role = 'job_seeker') => {
    set({ loading: true, error: null });
    try {
      console.warn('[SEND OTP] Sending OTP for registration...');
      console.warn('[SEND OTP] Email:', email);
      console.warn('[SEND OTP] Name:', name);
      console.warn('[SEND OTP] Role:', role);
      
      const response = await api.post('/api/auth/send-otp', { email, name, role });
      
      console.warn('[SEND OTP] API Response:', JSON.stringify(response.data));
      
      set({ email, loading: false });
      return { success: true, expiresIn: response.data.expiresIn };
    } catch (err) {
      console.error('[SEND OTP] Error:', err);
      console.error('[SEND OTP] Error message:', err.message);
      if (err.response) {
        console.error('[SEND OTP] Response data:', JSON.stringify(err.response.data));
      } else if (err.request) {
        console.error('[SEND OTP] No response received - check network and server');
        console.error('[SEND OTP] Base URL used:', api.defaults.baseURL);
      }
      const errMsg = getOtpSendErrorMessage(err);
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  verifyOtp: async (email, otp, name, role = 'job_seeker') => {
    set({ loading: true, error: null });
    try {
      console.warn('[VERIFY OTP] Starting OTP verification...');
      console.warn('[VERIFY OTP] Email:', email);
      console.warn('[VERIFY OTP] OTP:', otp);
      console.warn('[VERIFY OTP] Name:', name);
      console.warn('[VERIFY OTP] Role:', role);
      
      const response = await api.post('/api/auth/verify-otp', { email, otp, name, role });
      
      console.warn('[VERIFY OTP] API Response status:', response.status);
      console.warn('[VERIFY OTP] API Response data:', JSON.stringify(response.data));
      
      const { token, user } = response.data;
      
      if (token && user) {
        console.warn('[VERIFY OTP] Token received, saving to storage...');
        await Promise.all([
          setItem(STORAGE_KEYS.TOKEN, token),
          setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
        ]);
        console.warn('[VERIFY OTP] Auth data saved to storage successfully');
        set({ token, user, loading: false, email: null });
        console.warn('[VERIFY OTP] Store state updated');
      } else {
        console.warn('[VERIFY OTP] WARNING: Token or user missing from response!');
      }
      
      return { success: true };
    } catch (err) {
      console.error('[VERIFY OTP] Error:', err);
      console.error('[VERIFY OTP] Error name:', err.name);
      console.error('[VERIFY OTP] Error message:', err.message);
      if (err.response) {
        console.error('[VERIFY OTP] Response data:', JSON.stringify(err.response.data));
        console.error('[VERIFY OTP] Response status:', err.response.status);
      } else if (err.request) {
        console.error('[VERIFY OTP] No response received (network issue)');
      }
      const errMsg = err.response?.data?.message || 'Failed to verify OTP. Please try again.';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  loginWithOtp: async (email, otp) => {
    set({ loading: true, error: null });
    try {
      console.warn('[LOGIN OTP] Starting login OTP verification...');
      console.warn('[LOGIN OTP] Email:', email);
      console.warn('[LOGIN OTP] OTP:', otp);
      
      const response = await api.post('/api/auth/login', { email, otp });
      
      console.warn('[LOGIN OTP] API Response status:', response.status);
      console.warn('[LOGIN OTP] API Response data:', JSON.stringify(response.data));
      
      const { token, user } = response.data;
      if (token && user) {
        console.warn('[LOGIN OTP] Token received, saving to storage...');
        await Promise.all([
          setItem(STORAGE_KEYS.TOKEN, token),
          setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
        ]);
        console.warn('[LOGIN OTP] Auth data saved to storage successfully');
        set({ token, user, loading: false, email: null });
        console.warn('[LOGIN OTP] Store state updated');
      } else {
        console.warn('[LOGIN OTP] WARNING: Token or user missing from response!');
      }
      
      return { success: true };
    } catch (err) {
      console.error('[LOGIN OTP] Error:', err);
      console.error('[LOGIN OTP] Error name:', err.name);
      console.error('[LOGIN OTP] Error message:', err.message);
      if (err.response) {
        console.error('[LOGIN OTP] Response data:', JSON.stringify(err.response.data));
        console.error('[LOGIN OTP] Response status:', err.response.status);
      } else if (err.request) {
        console.error('[LOGIN OTP] No response received (network issue)');
      }
      const errMsg = err.response?.data?.message || 'Failed to login. Please try again.';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/auth/login', { email, password });
      const { token, user } = response.data;
      
      if (token && user) {
        await Promise.all([
          setItem(STORAGE_KEYS.TOKEN, token),
          setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
        ]);
        set({ token, user, loading: false });
      }
      
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to login. Please try again.';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  register: async (name, email, password, role) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/auth/register', { name, email, password, role });
      const { token, user } = response.data;
      
      if (token && user) {
        await Promise.all([
          setItem(STORAGE_KEYS.TOKEN, token),
          setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
        ]);
        set({ token, user, loading: false });
      }
      
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to register. Please try again.';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  googleLogin: async (idToken, role = 'job_seeker') => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/auth/google', { idToken, role });
      const { token, user } = response.data;
      
      if (token && user) {
        await Promise.all([
          setItem(STORAGE_KEYS.TOKEN, token),
          setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
        ]);
        set({ token, user, loading: false });
      }
      
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Google authentication failed.';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  logout: async () => {
    try {
      await Promise.all([
        removeItem(STORAGE_KEYS.TOKEN),
        removeItem(STORAGE_KEYS.USER),
      ]);
      set({ token: null, user: null, error: null, email: null });
    } catch (err) {
      console.error('Failed to logout:', err);
      set({ token: null, user: null, error: null, email: null });
    }
  },

  clearError: () => set({ error: null }),
}));