import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Set EXPO_PUBLIC_API_URL for a deployed API or a non-standard backend port.
const getBaseUrl = () => {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, '');
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri && (Platform.OS === 'android' || Platform.OS === 'ios')) {
    const host = new URL(`http://${hostUri}`).hostname;
    return `http://${host}:5000`;
  }

  if (Platform.OS === 'android') return 'http://10.0.2.2:5000';
  return 'http://localhost:5000';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 120000, // 2 minutes for AI processing like PDF/OCR/Gemini
  headers: {
    'Accept': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  async (config) => {
    // We import store inline to prevent circular dependency at startup
    const { useAuthStore } = require('../store/useAuthStore');
    const token = useAuthStore.getState().token;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // If sending FormData, let axios auto-detect Content-Type with boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
export { getBaseUrl };
