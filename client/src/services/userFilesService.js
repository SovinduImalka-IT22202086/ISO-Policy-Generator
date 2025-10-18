import api from './api';
import { handleApiError } from './api';

const userFilesService = {
  async list(kind, params) {
    try {
      const resp = await api.get('/user-files', { params: { ...(params||{}), ...(kind ? { kind } : {}) } });
      return { success: true, data: resp.data?.data || [] };
    } catch (error) {
      return { success: false, error: handleApiError(error) };
    }
  },
  async record(file) {
    try {
      const resp = await api.post('/user-files', file);
      return { success: true, data: resp.data?.data };
    } catch (error) {
      return { success: false, error: handleApiError(error) };
    }
  },
  async remove(id) {
    try {
      const resp = await api.delete(`/user-files/${id}`);
      return { success: true, data: resp.data?.data };
    } catch (error) {
      return { success: false, error: handleApiError(error) };
    }
  },
  async clear(kind, params) {
    try {
      const resp = await api.delete('/user-files', { params: { ...(params||{}), ...(kind ? { kind } : {}) } });
      return { success: true, data: resp.data?.data };
    } catch (error) {
      return { success: false, error: handleApiError(error) };
    }
  }
};

export default userFilesService;
