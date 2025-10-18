// 2. useAdmin.js - Custom hook for admin operations
// Location: client/src/hooks/useAdmin.js
// ============================================
import { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import toast from 'react-hot-toast';

export const useAdmin = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleError = (err) => {
    const message = err.response?.data?.message || 'An error occurred';
    setError(message);
    toast.error(message);
  };

  const getDashboardStats = async () => {
    setLoading(true);
    try {
      const data = await adminService.getDashboardStats();
      setLoading(false);
      return data;
    } catch (err) {
      handleError(err);
      setLoading(false);
    }
  };

  const getRecentActivity = async (limit) => {
    setLoading(true);
    try {
      const data = await adminService.getRecentActivity(limit);
      setLoading(false);
      return data;
    } catch (err) {
      handleError(err);
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getDashboardStats,
    getRecentActivity
  };
};