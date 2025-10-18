import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach Authorization header from accessToken for all requests
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (e) {
    // ignore storage errors
  }
  return config;
});

// Centralize 401 handling with silent refresh-and-retry once
let isRefreshing = false;
let pendingRequests = [];

function onRefreshed(newToken) {
  pendingRequests.forEach((cb) => cb(newToken));
  pendingRequests = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const originalRequest = error?.config || {};
    if (status === 401 && !originalRequest.__isRetryRequest) {
      // Don't try to refresh if the failed request is the refresh endpoint itself
      if (originalRequest?.url && String(originalRequest.url).includes('/auth/refresh')) {
        return Promise.reject(error);
      }
      // Try refresh token flow
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        return Promise.reject(error);
      }
      if (isRefreshing) {
        // queue the request until refresh completes
        return new Promise((resolve, reject) => {
          pendingRequests.push((newToken) => {
            if (!newToken) {
              reject(error);
              return;
            }
            try {
              originalRequest.__isRetryRequest = true;
              originalRequest.headers = originalRequest.headers || {};
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              resolve(api(originalRequest));
            } catch (e) {
              reject(e);
            }
          });
        });
      }

      isRefreshing = true;
      try {
        const resp = await api.post('/auth/refresh', { refreshToken });
        const newAccessToken = resp?.data?.accessToken || resp?.accessToken || resp?.data;
        if (newAccessToken) {
          localStorage.setItem('accessToken', newAccessToken);
          onRefreshed(newAccessToken);
          originalRequest.__isRetryRequest = true;
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        }
        // no token returned
        onRefreshed(null);
        return Promise.reject(error);
      } catch (e) {
        onRefreshed(null);
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export function handleApiError(err) {
  if (!err) return { message: 'Unknown error' };
  if (err.response) {
    return { message: err.response.data?.message || err.response.statusText || 'Server error', status: err.response.status };
  }
  return { message: err.message || String(err) };
}

export default api;