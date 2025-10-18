// Mapping Logic
// Location: client/src/services/policyMappingService.js
// ============================================
import { ismsQuestions } from '../data/ismsQuestions';

export const policyMappingService = {
  // Get recommended policies based on answers
  // NEW LOGIC: Only map when answer is "Yes" - indicating the policy/procedure is already in place
  getRecommendedPolicies: (answers) => {
    const recommendedPolicies = new Map();

    ismsQuestions.forEach(question => {
      const answer = answers?.[question.id];
      
      // UPDATED: Map policies ONLY when answer is "Yes"
      // "Yes" means the organization has this control in place and we should document it
      if (answer === 'Yes') {
        (question.mappedPolicies || []).forEach(policy => {
          if (!recommendedPolicies.has(policy.id)) {
            recommendedPolicies.set(policy.id, {
              ...policy,
              reasons: [],
              priority: 'high', // High priority as these are confirmed existing policies
              mappedFrom: [] // Track which questions mapped this policy
            });
          }
          const policyData = recommendedPolicies.get(policy.id);
          policyData.reasons.push({
            question: question.question,
            answer: answer,
            questionId: question.id
          });
          policyData.mappedFrom.push({
            questionId: question.id,
            questionText: question.question
          });
        });
      }
    });

    // Convert Map to Array and sort by priority
    return Array.from(recommendedPolicies.values()).sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1);
    });
  },

  // Get recommended items separated by type (policies vs procedures)
  getRecommendedByType: (answers) => {
    const allRecommended = policyMappingService.getRecommendedPolicies(answers);
    
    const policies = allRecommended.filter(item => 
      item.type === 'policy' || item.type === 'document'
    );
    
    const procedures = allRecommended.filter(item => 
      item.type === 'procedure'
    );

    return {
      policies,
      procedures,
      all: allRecommended
    };
  },

  // Get all unique policies from questions
  getAllPolicies: () => {
    const allPolicies = new Map();
    
    ismsQuestions.forEach(question => {
      (question.mappedPolicies || []).forEach(policy => {
        if (!allPolicies.has(policy.id)) {
          allPolicies.set(policy.id, policy);
        }
      });
    });

    return Array.from(allPolicies.values());
  },

  // Get policy details by ID
  getPolicyById: (policyId) => {
    const allPolicies = policyMappingService.getAllPolicies();
    return allPolicies.find(p => p.id === policyId);
  }
};

export default policyMappingService;
