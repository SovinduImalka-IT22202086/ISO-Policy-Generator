import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const cachedRaw = localStorage.getItem('user');
      const cached = cachedRaw ? JSON.parse(cachedRaw) : null;

      if (token) {
        try {
          // Prefer the dedicated /auth/me endpoint which returns the canonical user profile
          const resp = await authService.me();
          const resolvedUser = resp?.user || resp;
          if (resolvedUser) {
            setUser(resolvedUser);
            try { localStorage.setItem('user', JSON.stringify(resolvedUser)); } catch (e) { /* ignore */ }
            setIsAuthenticated(true);
          }
        } catch (e) {
          // if /me fails, fall back to cached user
          if (cached) {
            setUser(cached);
            setIsAuthenticated(true);
          } else {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
          }
        }
      }
    } catch (error) {
      // token verify failed; try to restore user from localStorage as a graceful fallback
      try {
        const cached = localStorage.getItem('user');
        if (cached) {
          setUser(JSON.parse(cached));
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      } catch (e) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
    } finally {
      setLoading(false);
    }
  };

  const login = (userData, tokens) => {
    setUser(userData);
    setIsAuthenticated(true);
    if (tokens?.accessToken) localStorage.setItem('accessToken', tokens.accessToken);
    if (tokens?.refreshToken) localStorage.setItem('refreshToken', tokens.refreshToken);
    try { 
      localStorage.setItem('user', JSON.stringify(userData)); 
      // also store a lightweight org profile for other parts of the app
      if (userData?.organizationName) {
        try { localStorage.setItem('orgProfile', JSON.stringify({ name: userData.organizationName })); } catch (e) { /* ignore */ }
      }
    } catch (e) { /* ignore */ }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthContext;