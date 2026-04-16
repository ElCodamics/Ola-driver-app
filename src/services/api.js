import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Automatically pointing to your XAMPP htdocs/backend/api address
const API_BASE_URL = 'http://192.168.0.8/backend/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout to prevent infinite loading
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercept requests to attach Authorization header
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('driverToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn("Error getting token from Secure Store", e);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
