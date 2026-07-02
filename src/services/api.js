import axios from 'axios';
import { Platform } from 'react-native';

// Set base URL dynamically based on current platform/emulator environment
// Android emulator uses 10.0.2.2 to access host localhost.
// iOS simulator/web can use localhost directly.
const getBaseUrl = () => {
  if (Platform.OS === 'android') {
    return 'http://192.168.1.101:5000';
    // return 'http://10.0.2.2:5000';
  }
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
