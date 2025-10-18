import api from './api';
import { handleApiError } from './api';

export const organizationService = {
  // Get current organization profile
  async getOrganizationProfile() {
    try {
        const response = await api.get('/organization');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: handleApiError(error)
      };
    }
  },

  // Create or update organization profile
  async saveOrganizationProfile(profileData) {
    try {
  // Use POST to create or update organization (server currently accepts POST /organization)
  const response = await api.post('/organization', profileData);
      
      // Store in localStorage for quick access
      const storedProfile = response.data.profile || response.data;
      localStorage.setItem('orgProfile', JSON.stringify(storedProfile));
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: handleApiError(error)
      };
    }
  },

  // Compatibility alias used by OrganizationContext
  async create(profileData) {
    return await this.saveOrganizationProfile(profileData);
  },

  // Get available industries
  async getIndustries() {
    try {
      // This could be an API call, but for now we'll return static data
      const industries = [
        { value: 'healthcare', label: 'Healthcare', icon: '🏥', regulations: ['HIPAA', 'GDPR'] },
        { value: 'finance', label: 'Finance & Banking', icon: '💳', regulations: ['PCI-DSS', 'SOX', 'GDPR'] },
        { value: 'technology', label: 'Technology/SaaS', icon: '💻', regulations: ['GDPR', 'ISO27001:2022'] },
        { value: 'education', label: 'Education', icon: '🎓', regulations: ['FERPA', 'GDPR'] },
        { value: 'government', label: 'Government', icon: '🏛️', regulations: ['Local Laws', 'ISO27001:2022'] },
        { value: 'other', label: 'Other Industry', icon: '🏢', regulations: ['GDPR', 'ISO27001:2022'] }
      ];
      
      return {
        success: true,
        data: industries
      };
    } catch (error) {
      return {
        success: false,
        error: handleApiError(error)
      };
    }
  },

  // Get available regulations
  async getRegulations() {
    try {
      const regulations = [
        { id: 'ISO27001:2022', name: 'ISO 27001:2022', description: 'Information security management system', category: 'framework', mandatory: true },
        { id: 'HIPAA', name: 'HIPAA', description: 'Health Insurance Portability and Accountability Act', category: 'healthcare', regions: ['US'] },
        { id: 'PCI-DSS', name: 'PCI DSS', description: 'Payment Card Industry Data Security Standard', category: 'finance', regions: ['Global'] },
        { id: 'GDPR', name: 'GDPR', description: 'General Data Protection Regulation', category: 'privacy', regions: ['EU', 'EEA'] },
        { id: 'SOX', name: 'SOX', description: 'Sarbanes-Oxley Act', category: 'finance', regions: ['US'] },
        { id: 'FERPA', name: 'FERPA', description: 'Family Educational Rights and Privacy Act', category: 'education', regions: ['US'] },
        { id: 'CCPA', name: 'CCPA', description: 'California Consumer Privacy Act', category: 'privacy', regions: ['US-CA'] },
        { id: 'PIPEDA', name: 'PIPEDA', description: 'Personal Information Protection Act', category: 'privacy', regions: ['CA'] }
      ];
      
      return {
        success: true,
        data: regulations
      };
    } catch (error) {
      return {
        success: false,
        error: handleApiError(error)
      };
    }
  },

  // Get organization statistics
  async getOrganizationStats() {
    try {
      const response = await api.get('/organization/stats');
      return {
        success: response.data.success || true,
        data: response.data.data || response.data
      };
    } catch (error) {
      return {
        success: false,
        error: handleApiError(error)
      };
    }
  },

  // Get organization activity (recent)
  async getOrganizationActivity(limit = 10) {
    try {
      const response = await api.get(`/organization/activity?limit=${limit}`);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: handleApiError(error) };
    }
  },

  // Get organization files statistics
  async getOrganizationFilesStats() {
    try {
      const response = await api.get('/settings/org-files-stats');
      return {
        success: true,
        data: response.data.data || response.data
      };
    } catch (error) {
      return {
        success: false,
        error: handleApiError(error)
      };
    }
  },

  // Get cached organization profile from localStorage
  getCachedOrganizationProfile() {
    try {
      const cached = localStorage.getItem('orgProfile');
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Error reading cached organization profile:', error);
      return null;
    }
  },

  // Clear cached organization data
  clearCachedData() {
    localStorage.removeItem('orgProfile');
  }
};

export default organizationService;