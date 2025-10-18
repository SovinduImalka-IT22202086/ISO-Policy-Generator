import api from './api';
import { handleApiError } from './api';

export const recommendationService = {
  // Generate policy recommendations
  async generateRecommendations(orgProfile, assessment) {
    try {
      const response = await api.post('/recommendations/run', {
        org_id: localStorage.getItem('tenantId'),
        response_id: localStorage.getItem('assessmentId'),
        org_profile: orgProfile,
        assessment: assessment
      });

      // Store recommendations
      localStorage.setItem('recommendations', JSON.stringify(response.data));

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      // Fallback to rule-based recommendations if API fails
      console.warn('API failed, using rule-based recommendations');
      const ruleBasedRecommendations = this.generateRuleBasedRecommendations(orgProfile, assessment);
      
      return {
        success: true,
        data: ruleBasedRecommendations,
        fromCache: true
      };
    }
  },

  // Get latest recommendations
  async getLatestRecommendations() {
    try {
      const response = await api.get('/recommendations/latest');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      // Return cached recommendations
      const cached = this.getCachedRecommendations();
      if (cached) {
        return {
          success: true,
          data: cached,
          fromCache: true
        };
      }
      return {
        success: false,
        error: handleApiError(error)
      };
    }
  },

  // Generate rule-based recommendations (fallback)
  generateRuleBasedRecommendations(orgProfile, assessment) {
    const recommendations = [];
    
    // Base ISO 27001 controls for all organizations
    recommendations.push({
      control_id: 'A.5.1',
      control: 'Information Security Policy',
      score: 0.95,
      rationale: 'Required for all organizations as per ISO 27001 framework',
      templates: ['information_security_policy'],
      priority: 'high'
    });

    recommendations.push({
      control_id: 'A.8.3',
      control: 'Backup Policy',
      score: 0.90,
      rationale: 'Data backup and recovery procedures are essential',
      templates: ['backup_policy'],
      priority: 'high'
    });

    // Assessment-based rules
  if (assessment && (assessment.access_management === 'no' || assessment.access_management === 'partial')) {
      recommendations.push({
        control_id: 'A.9.2',
        control: 'User Access Provisioning',
        score: 0.82,
        rationale: 'Based on assessment: Access management needs improvement',
        templates: ['access_control_policy', 'user_access_procedure'],
        priority: 'medium'
      });
    }

  if (assessment && (assessment.mfa === 'no' || assessment.mfa === 'partial')) {
      recommendations.push({
        control_id: 'A.9.4',
        control: 'Multi-factor Authentication',
        score: 0.84,
        rationale: 'Based on assessment: MFA implementation needed',
        templates: ['authentication_policy'],
        priority: 'medium'
      });
    }

  if (assessment && (assessment.encryption === 'no' || assessment.encryption === 'partial')) {
      recommendations.push({
        control_id: 'A.10.1',
        control: 'Encryption Policy',
        score: 0.86,
        rationale: 'Based on assessment: Encryption controls required',
        templates: ['cryptography_policy', 'data_encryption_procedure'],
        priority: 'high'
      });
    }
    
  if (assessment && (assessment.incident_response === 'no' || assessment.incident_response === 'partial')) {
      recommendations.push({
        control_id: 'A.5.33',
        control: 'Incident Response Policy',
        score: 0.88,
        rationale: 'Based on assessment: Incident response procedures needed',
        templates: ['incident_response_policy'],
        priority: 'high'
      });
    }

  if (assessment && (assessment.logs === 'no' || assessment.logs === 'partial' || assessment.logging === 'no' || assessment.logging === 'partial')) {
      recommendations.push({
        control_id: 'A.8.4',
        control: 'Event Logging',
        score: 0.78,
        rationale: 'Based on assessment: Logging and monitoring procedures needed',
        templates: ['logging_monitoring_policy'],
        priority: 'medium'
      });
    }
    
  if (assessment && (assessment.backups === 'no' || assessment.backups === 'partial')) {
      recommendations.push({
        control_id: 'A.8.3',
        control: 'Backup Policy',
        score: 0.85,
        rationale: 'Based on assessment: Backup procedures need improvement',
        templates: ['backup_policy'],
        priority: 'high'
      });
    }

    // Remove duplicates and sort by score
    const uniqueRecommendations = recommendations.reduce((acc, current) => {
      const x = acc.find(item => item.control_id === current.control_id);
      if (!x) {
        return acc.concat([current]);
      } else {
        // Keep the one with higher score
        if (current.score > x.score) {
          return acc.filter(item => item.control_id !== current.control_id).concat([current]);
        }
        return acc;
      }
    }, []);

    return uniqueRecommendations.sort((a, b) => b.score - a.score);
  },

  // Get control details
  async getControlDetails(controlId) {
    try {
      const response = await api.get(`/controls/${controlId}`);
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

  // Get cached recommendations from localStorage
  getCachedRecommendations() {
    try {
      const cached = localStorage.getItem('recommendations');
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Error reading cached recommendations:', error);
      return null;
    }
  },

  // Save selected policies
  saveSelectedPolicies(selectedPolicies) {
    localStorage.setItem('selectedPolicies', JSON.stringify(selectedPolicies));
  },

  // Get selected policies
  getSelectedPolicies() {
    try {
      const cached = localStorage.getItem('selectedPolicies');
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Error reading selected policies:', error);
      return [];
    }
  }
};

export default recommendationService;