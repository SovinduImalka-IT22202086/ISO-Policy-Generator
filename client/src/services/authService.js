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

export const authService = {
  // Sign up new organization
  signUp: async (data) => {
    const response = await api.post('/auth/signup', data);
    return response.data;
  },

  // Send OTP to email (now accepts password)
  sendOTP: async (email, password) => {
    try {
      const normalized = String(email || '').toLowerCase();
  // Always call the public start endpoint; server will validate user/password and role
  const response = await api.post('/auth/otp/start-public', { email, password });
      const data = response.data;
      // If server returned dev otp because SMTP is not configured, only surface it when explicitly enabled
      const allowDev = Boolean(import.meta.env && import.meta.env.VITE_SHOW_DEV_OTP === 'true');
      if (!allowDev && data && data.otp && !data.previewUrl && !data.sent) {
        // Hide dev OTP in UI, but keep call successful
        return { success: true };
      }
      return data;
    } catch (err) {
      // Do NOT fallback on server responses (e.g., 401 Invalid credentials, 403, etc.)
      if (err && err.response) throw err;
      // Optional dev-only fallback for true network issues (no server response)
      if (import.meta.env && import.meta.env.DEV && Boolean(import.meta.env.VITE_SHOW_DEV_OTP === 'true')) {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        try { localStorage.setItem(`dev_otp_${email}`, code); } catch (_) {}
        return { success: true, otp: code };
      }
      throw err;
    }
  },

  // Verify OTP code
  verifyOTP: async (email, code) => {
    try {
      const response = await api.post('/auth/otp/verify', { email, code });
      return response.data;
    } catch (err) {
      // Do NOT fallback if server responded with any error; only on network failures
      if (err && err.response) throw err;
      if (import.meta.env && import.meta.env.DEV) {
        try {
          const stored = localStorage.getItem(`dev_otp_${email}`);
          if (stored && stored === String(code)) {
            return {
              user: { name: 'Dev User', email },
              accessToken: 'dev-access-token',
              refreshToken: 'dev-refresh-token'
            };
          }
        } catch (_) {}
      }
      throw err;
    }
  },

  // Verify token validity
  verifyToken: async (token) => {
    const response = await api.get('/auth/verify', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Get current authenticated user profile (preferred for rehydration)
  me: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Refresh access token
  refreshToken: async (refreshToken) => {
    const response = await api.post('/auth/refresh', { refreshToken });
    return response.data;
  },
};