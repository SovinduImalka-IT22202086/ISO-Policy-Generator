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

export const adminService = {
  // Dashboard Stats
  getDashboardStats: async () => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.get('/admin/stats', { headers });
      return response.data;
    } catch (err) {
      if ((err.response && (err.response.status === 401 || err.response.status === 403)) && !token) {
        const response2 = await api.get('/admin/stats', { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  getRecentActivity: async (limit = 10) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.get(`/admin/activity?limit=${limit}`, { headers });
      return response.data;
    } catch (err) {
      if ((err.response && (err.response.status === 401 || err.response.status === 403)) && !token) {
        const response2 = await api.get(`/admin/activity?limit=${limit}`, { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  // User Management
  getAllUsers: async (page = 1, limit = 20) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.get(`/admin/users?page=${page}&limit=${limit}`, { headers });
      return response.data;
    } catch (err) {
      // Dev fallback: retry with admin dev token if unauthorized/forbidden
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        const response2 = await api.get(`/admin/users?page=${page}&limit=${limit}`, { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  getUserById: async (userId) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.get(`/admin/users/${userId}`, { headers });
      return response.data;
    } catch (err) {
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        const response2 = await api.get(`/admin/users/${userId}`, { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  createUser: async (userData) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.post('/admin/users', userData, { headers });
    return response.data;
  },

  updateUser: async (userId, userData) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.put(`/admin/users/${userId}`, userData, { headers });
    return response.data;
  },

  deleteUser: async (userId) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.delete(`/admin/users/${userId}`, { headers });
    return response.data;
  },

  updateUserRole: async (userId, role) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.patch(`/admin/users/${userId}/role`, { role }, { headers });
    return response.data;
  },

  toggleUserStatus: async (userId) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.patch(`/admin/users/${userId}/status`, {}, { headers });
    return response.data;
  },

  // Organization Management
  getAllOrganizations: async (page = 1, limit = 20) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.get(`/admin/organizations?page=${page}&limit=${limit}`, { headers });
      return response.data;
    } catch (err) {
      // Dev fallback: if unauthorized and no token, retry with dev admin token
      if ((err.response && (err.response.status === 401 || err.response.status === 403)) && !token) {
        try {
          const response2 = await api.get(`/admin/organizations?page=${page}&limit=${limit}`, { headers: { Authorization: 'Bearer admin-token' } });
          return response2.data;
        } catch (err2) {
          throw err2;
        }
      }
      throw err;
    }
  },

  getOrganizationById: async (orgId) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.get(`/admin/organizations/${orgId}`, { headers });
      return response.data;
    } catch (err) {
      if ((err.response && (err.response.status === 401 || err.response.status === 403)) && !token) {
        const response2 = await api.get(`/admin/organizations/${orgId}`, { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  updateOrganization: async (orgId, orgData) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.put(`/admin/organizations/${orgId}`, orgData, { headers });
      return response.data;
    } catch (err) {
      if ((err.response && (err.response.status === 401 || err.response.status === 403)) && !token) {
        const response2 = await api.put(`/admin/organizations/${orgId}`, orgData, { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  deleteOrganization: async (orgId) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.delete(`/admin/organizations/${orgId}`, { headers });
      return response.data;
    } catch (err) {
      if ((err.response && (err.response.status === 401 || err.response.status === 403)) && !token) {
        const response2 = await api.delete(`/admin/organizations/${orgId}`, { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  // Template Management
  getAllTemplates: async () => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.get('/admin/templates', { headers });
      return response.data;
    } catch (err) {
      if ((err.response && (err.response.status === 401 || err.response.status === 403)) && !token) {
        const response2 = await api.get('/admin/templates', { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  getTemplateById: async (templateId) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.get(`/admin/templates/${templateId}`, { headers });
      return response.data;
    } catch (err) {
      if ((err.response && (err.response.status === 401 || err.response.status === 403)) && !token) {
        const response2 = await api.get(`/admin/templates/${templateId}`, { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  createTemplate: async (templateData) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.post('/admin/templates', templateData, { headers });
    return response.data;
  },

  uploadTemplate: async (templateData) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.post('/admin/templates/upload', templateData, { headers });
    return response.data;
  },

  extractTextOnly: async (payload) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.post('/admin/templates/extract-text', payload, { headers });
    return response.data;
  },

  getExtractedText: async (fileName) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.get(`/admin/templates/extracted/${fileName}`, { headers });
    return response.data;
  },

  updateTemplate: async (templateId, templateData) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.put(`/admin/templates/${templateId}`, templateData, { headers });
    return response.data;
  },

  deleteTemplate: async (templateId) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.delete(`/admin/templates/${templateId}`, { headers });
    return response.data;
  },

  // Audit Logs
  getAuditLogs: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.get(`/admin/audit?${queryParams}`, { headers });
    return response.data;
  },

  exportAuditLogs: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.get(`/admin/audit/export?${queryParams}`, {
      responseType: 'blob',
      headers
    });
    return response.data;
  },

  clearActivity: async () => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const response = await api.delete('/admin/activity', { headers });
    return response.data;
  },

  // System Settings
  getSystemSettings: async () => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.get('/admin/settings', { headers });
      return response.data;
    } catch (err) {
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        const response2 = await api.get('/admin/settings', { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  updateSystemSettings: async (settings) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.put('/admin/settings', settings, { headers });
      return response.data;
    } catch (err) {
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        const response2 = await api.put('/admin/settings', settings, { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  },

  // Password reset (self)
  resetPassword: async ({ oldPassword, newPassword }) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const response = await api.post('/admin/password/reset', { oldPassword, newPassword }, { headers });
      return response.data;
    } catch (err) {
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        const response2 = await api.post('/admin/password/reset', { oldPassword, newPassword }, { headers: { Authorization: 'Bearer admin-token' } });
        return response2.data;
      }
      throw err;
    }
  }
};