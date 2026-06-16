import { create } from 'zustand';
import api from '../services/api';
import { getItem, setItem, removeItem } from '../utils/storage';

const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'auth_user',
};

export const useAuthStore = create((set, get) => ({
  token: null,
  user: null,
  loading: false,
  error: null,
  email: null, // Store email during OTP flow
  isInitialized: false,

  // Initialize store from storage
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
        set({ 
          token, 
          user: user ? JSON.parse(user) : null,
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

  // Persist token and user to storage
  setAuthData: async (token, user) => {
    try {
      console.log('Saving auth data:', { token: !!token, user: !!user });
      // Save to storage
      await Promise.all([
        setItem(STORAGE_KEYS.TOKEN, token),
        setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
      ]);
      // Update state immediately
      set({ token, user });
      console.log('Auth data saved successfully');
    } catch (err) {
      console.error('Failed to save auth data:', err);
      // Still update state even if storage fails
      set({ token, user });
    }
  },

  // Clear auth data from storage and store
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

  // Send OTP for login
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
        console.error('[SEND OTP LOGIN] No response received - check network');
      }
      const errMsg = err.response?.data?.message || 'Failed to send OTP. Please try again.';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // Send OTP for registration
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
      const errMsg = err.response?.data?.message || 'Failed to send OTP. Please try again.';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // Verify OTP and complete registration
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
      
      // Directly set the auth data
      if (token && user) {
        console.warn('[VERIFY OTP] Token received, saving to storage...');
        // Save to storage
        await Promise.all([
          setItem(STORAGE_KEYS.TOKEN, token),
          setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
        ]);
        console.warn('[VERIFY OTP] Auth data saved to storage successfully');
        // Update store state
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

  // Login with OTP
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
      // Directly set the auth data
      if (token && user) {
        console.warn('[LOGIN OTP] Token received, saving to storage...');
        await Promise.all([
          setItem(STORAGE_KEYS.TOKEN, token),
          setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
        ]);
        console.warn('[LOGIN OTP] Auth data saved to storage successfully');
        // Update store state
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

  // Old login method kept for backward compatibility
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/auth/login', { email, password });
      const { token, user } = response.data;
      
      // Directly set the auth data
      if (token && user) {
        // Save to storage
        await Promise.all([
          setItem(STORAGE_KEYS.TOKEN, token),
          setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
        ]);
        // Update store state
        set({ token, user, loading: false });
      }
      
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to login. Please try again.';
      set({ error: errMsg, loading: false });
      return { success: false, error: errMsg };
    }
  },

  // Old register method kept for backward compatibility
  register: async (name, email, password, role) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/api/auth/register', { name, email, password, role });
      const { token, user } = response.data;
      
      // Directly set the auth data
      if (token && user) {
        // Save to storage
        await Promise.all([
          setItem(STORAGE_KEYS.TOKEN, token),
          setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
        ]);
        // Update store state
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
      
      // Directly set the auth data
      if (token && user) {
        // Save to storage
        await Promise.all([
          setItem(STORAGE_KEYS.TOKEN, token),
          setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
        ]);
        // Update store state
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