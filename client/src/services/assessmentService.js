import api from './api';
import { handleApiError } from './api';

export const assessmentService = {
  // Get assessment questionnaire
  async getQuestionnaire(version = 'v1') {
    try {
      const response = await api.get(`/questionnaire?version=${version}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      // Fallback to default questionnaire if API fails
      const defaultQuestionnaire = this.getDefaultQuestionnaire();
      return {
        success: true,
        data: defaultQuestionnaire,
        fromCache: true
      };
    }
  },

  // Submit assessment responses
  async submitAssessment(responses) {
    try {
      const response = await api.post('/organization/responses', {
        questionnaire_id: 'q_v1',
        answers: responses
      });

      // Store in localStorage
      localStorage.setItem('assessment', JSON.stringify(responses));
      localStorage.setItem('assessmentId', response.data.response_id);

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

  // Get assessment results
  async getAssessmentResults(responseId) {
    try {
  const response = await api.get(`/organization/responses/${responseId}`);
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

  // Get default questionnaire (fallback)
  getDefaultQuestionnaire() {
    return {
      id: 'q_v1',
      version: '1.0',
      title: 'ISO 27001 Security Assessment',
      description: 'Evaluate your organization\'s security posture for ISO 27001 compliance',
      questions: [
        {
          id: 'data_types',
          question: 'What types of sensitive data do you handle?',
          type: 'multiselect',
          options: [
            { value: 'PII', label: 'Personally Identifiable Information (PII)' },
            { value: 'PHI', label: 'Protected Health Information (PHI)' },
            { value: 'financial', label: 'Financial Data' },
            { value: 'cardholder', label: 'Payment Card Data' },
            { value: 'intellectual', label: 'Intellectual Property' },
            { value: 'other', label: 'Other sensitive data' }
          ],
          weight: 0.9
        },
        {
          id: 'card_data',
          question: 'Do you process or store payment card data?',
          type: 'boolean',
          options: [
            { value: true, label: 'Yes' },
            { value: false, label: 'No' }
          ],
          weight: 0.8
        },
        {
          id: 'access_management',
          question: 'Do you have user access management policies in place?',
          type: 'tri-state',
          options: [
            { value: 'yes', label: 'Yes, fully implemented' },
            { value: 'partial', label: 'Partially implemented' },
            { value: 'no', label: 'No' }
          ],
          weight: 0.7
        },
        {
          id: 'mfa',
          question: 'Do you use multi-factor authentication (MFA) for critical systems?',
          type: 'tri-state',
          options: [
            { value: 'yes', label: 'Yes, for all critical systems' },
            { value: 'partial', label: 'For some systems only' },
            { value: 'no', label: 'No' }
          ],
          weight: 0.8
        },
        {
          id: 'encryption',
          question: 'Do you encrypt data at rest and in transit?',
          type: 'tri-state',
          options: [
            { value: 'yes', label: 'Yes, both at rest and in transit' },
            { value: 'partial', label: 'Partial implementation' },
            { value: 'no', label: 'No' }
          ],
          weight: 0.9
        },
        {
          id: 'logging',
          question: 'Do you maintain system and security logs?',
          type: 'tri-state',
          options: [
            { value: 'yes', label: 'Yes, comprehensive logging' },
            { value: 'partial', label: 'Basic logging only' },
            { value: 'no', label: 'No' }
          ],
          weight: 0.6
        },
        {
          id: 'backup',
          question: 'Do you have regular backup procedures?',
          type: 'tri-state',
          options: [
            { value: 'yes', label: 'Yes, automated and tested' },
            { value: 'partial', label: 'Manual or untested' },
            { value: 'no', label: 'No' }
          ],
          weight: 0.7
        },
        {
          id: 'risk_appetite',
          question: 'What is your organization\'s risk appetite?',
          type: 'single',
          options: [
            { value: 'low', label: 'Low - Prefer comprehensive controls' },
            { value: 'moderate', label: 'Moderate - Balanced approach' },
            { value: 'high', label: 'High - Focus on critical controls only' }
          ],
          weight: 0.5
        }
      ]
    };
  },

  // Calculate security maturity score
  calculateMaturityScore(answers) {
    const questionnaire = this.getDefaultQuestionnaire();
    let totalScore = 0;
    let maxScore = 0;

    questionnaire.questions.forEach(question => {
      maxScore += question.weight;
      
      const answer = answers[question.id];
      if (answer) {
        let score = 0;
        
        switch (question.type) {
          case 'boolean':
            score = answer ? question.weight : 0;
            break;
          case 'tri-state':
            if (answer === 'yes') score = question.weight;
            else if (answer === 'partial') score = question.weight * 0.5;
            break;
          case 'multiselect':
            // More data types = higher risk = more controls needed
            score = Math.min(question.weight, answer.length * 0.2);
            break;
          case 'single':
            if (answer === 'low') score = question.weight;
            else if (answer === 'moderate') score = question.weight * 0.7;
            else if (answer === 'high') score = question.weight * 0.3;
            break;
        }
        
        totalScore += score;
      }
    });

    const maturityPercentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    
    return {
      score: Math.round(maturityPercentage),
      level: this.getMaturityLevel(maturityPercentage),
      totalScore: Math.round(totalScore * 100) / 100,
      maxScore: Math.round(maxScore * 100) / 100
    };
  },

  // Get maturity level based on score
  getMaturityLevel(score) {
    if (score >= 80) return 'advanced';
    if (score >= 60) return 'intermediate';
    if (score >= 40) return 'basic';
    return 'initial';
  },

  // Get cached assessment from localStorage
  getCachedAssessment() {
    try {
      const cached = localStorage.getItem('assessment');
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Error reading cached assessment:', error);
      return null;
    }
  }
};

export default assessmentService;