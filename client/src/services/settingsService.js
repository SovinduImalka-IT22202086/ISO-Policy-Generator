import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token is invalid or expired
      console.error('Authentication failed:', error.response?.data?.message);
    }
    return Promise.reject(error);
  }
);

export const settingsService = {
  // Get organization/user account details
  getAccountDetails: async () => {
    const response = await api.get('/settings/account');
    return response.data;
  },

  // Get organization activity/audit logs
  getActivityLogs: async () => {
    const response = await api.get('/settings/activity');
    return response.data;
  },

  // Change password
  changePassword: async (currentPassword, newPassword, confirmNewPassword) => {
    const response = await api.post('/settings/password/change', {
      currentPassword,
      newPassword,
      confirmNewPassword
    });
    return response.data;
  },
};
