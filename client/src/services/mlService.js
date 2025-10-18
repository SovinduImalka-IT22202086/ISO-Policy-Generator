import api from './api';

/**
 * ML Service - Interface for ML-powered recommendation engine
 * Communicates with backend which handles ML service integration
 */

const mlService = {
  /**
   * Get ML-powered recommendations based on assessment data
   * @param {Object} assessmentData - Assessment and organization profile data
   * @param {Object} assessmentData.org_profile - Organization profile
   * @param {string} assessmentData.org_profile.industry - Industry type
   * @param {string} assessmentData.org_profile.sizeBand - Company size
   * @param {Object} assessmentData.assessment - Assessment answers
   * @param {Array} assessmentData.assessment.dataTypes - Types of data handled
   * @param {string} assessmentData.assessment.mfa - MFA status
   * @param {string} assessmentData.assessment.encryption - Encryption status
   * @returns {Promise<Object>} Recommendations with ML scores
   */
  async getRecommendations(assessmentData) {
    try {
      const response = await api.post('/recommendations/run', assessmentData);
      return {
        success: true,
        recommendations: response.data?.data?.recommendations || [],
        metadata: {
          id: response.data?.data?.id,
          createdAt: response.data?.data?.createdAt,
          org_id: response.data?.data?.org_id
        }
      };
    } catch (error) {
      console.error('ML Service error:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to get recommendations',
        recommendations: []
      };
    }
  },

  /**
   * Get latest recommendations for an organization
   * @param {string} orgId - Organization ID
   * @param {string} responseId - Optional response ID
   * @returns {Promise<Object>} Latest recommendations
   */
  async getLatest(orgId, responseId = null) {
    try {
      const params = { org_id: orgId };
      if (responseId) params.response_id = responseId;

      const response = await api.get('/recommendations/latest', { params });
      return {
        success: true,
        data: response.data?.data || null
      };
    } catch (error) {
      console.error('Failed to get latest recommendations:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        data: null
      };
    }
  },

  /**
   * List all recommendations with optional filters
   * @param {number} limit - Maximum number of results
   * @returns {Promise<Object>} List of recommendations
   */
  async list(limit = 20) {
    try {
      const response = await api.get('/recommendations', { params: { limit } });
      return {
        success: true,
        data: response.data?.data || []
      };
    } catch (error) {
      console.error('Failed to list recommendations:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        data: []
      };
    }
  },

  /**
   * Format assessment data for ML service
   * @param {Object} orgProfile - Organization profile
   * @param {Object} assessment - Assessment answers
   * @returns {Object} Formatted data ready for ML service
   */
  formatAssessmentData(orgProfile, assessment) {
    return {
      org_id: orgProfile.id || orgProfile.org_id,
      response_id: assessment.id || assessment.response_id,
      org_profile: {
        industry: orgProfile.industry || 'software',
        sizeBand: orgProfile.sizeBand || orgProfile.size || '11-50',
        name: orgProfile.name
      },
      assessment: {
        // Data handling
        dataTypes: assessment.dataTypes || assessment.data_types || ['PII'],
        
        // Security controls
        mfa: assessment.mfa || assessment.access_management || 'No',
        encryption: assessment.encryption || assessment.encryption_at_rest || 'No',
        logs: assessment.logs || assessment.logging || 'No',
        vulnerability_scans: assessment.vulnerability_scans || assessment.vuln_scans || 'No',
        
        // Infrastructure
        cloud_stack: assessment.cloud_stack || false,
        on_prem: assessment.on_prem !== undefined ? assessment.on_prem : true,
        
        // Compliance
        regulations: assessment.regulations || [],
        
        // Third-party
        data_transfer: assessment.data_transfer || false,
        third_party_vendors: assessment.third_party_vendors || false,
        
        // Include any additional assessment fields
        ...assessment
      }
    };
  },

  /**
   * Parse recommendation priority and return color/badge info
   * @param {string} priority - Priority level (high/medium/low)
   * @returns {Object} UI metadata for priority
   */
  getPriorityInfo(priority) {
    const priorityMap = {
      high: {
        color: 'red',
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
        borderColor: 'border-red-300',
        label: 'High Priority',
        icon: '🔴'
      },
      medium: {
        color: 'yellow',
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800',
        borderColor: 'border-yellow-300',
        label: 'Medium Priority',
        icon: '🟡'
      },
      low: {
        color: 'green',
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
        borderColor: 'border-green-300',
        label: 'Low Priority',
        icon: '🟢'
      }
    };
    return priorityMap[priority?.toLowerCase()] || priorityMap.low;
  },

  /**
   * Get source badge info
   * @param {string} source - Recommendation source (ml-based/rule-based/hybrid)
   * @returns {Object} UI metadata for source
   */
  getSourceInfo(source) {
    const sourceMap = {
      'ml-based': {
        label: 'AI Powered',
        bgColor: 'bg-purple-100',
        textColor: 'text-purple-800',
        icon: '🤖'
      },
      'rule-based': {
        label: 'Rule Based',
        bgColor: 'bg-blue-100',
        textColor: 'text-blue-800',
        icon: '📋'
      },
      'hybrid': {
        label: 'Hybrid AI',
        bgColor: 'bg-indigo-100',
        textColor: 'text-indigo-800',
        icon: '⚡'
      }
    };
    return sourceMap[source] || sourceMap['rule-based'];
  }
};

export default mlService;
