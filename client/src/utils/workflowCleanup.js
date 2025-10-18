/**
 * Workflow Data Cleanup Utilities
 * 
 * These functions handle clearing workflow-related data from localStorage
 * to ensure fresh starts when users complete tasks or restart the workflow.
 */

/**
 * Clear all workflow-related data from localStorage
 */
export const clearAllWorkflowData = () => {
  const keysToRemove = [
    'ismsAnswers',
    'assessmentId',
    'recommendedPolicies',
    'recommendedProcedures',
    'selectedPolicies',
    'generatedDocuments'
  ];
  
  keysToRemove.forEach(key => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Failed to remove ${key} from localStorage:`, error);
    }
  });
  
  console.log('✅ All workflow data cleared from localStorage');
};

/**
 * Clear only assessment-related data (for restarting assessment)
 */
export const clearAssessmentData = () => {
  const keysToRemove = [
    'ismsAnswers',
    'assessmentId',
    'recommendedPolicies',
    'recommendedProcedures',
    'selectedPolicies',
    'generatedDocuments'
  ];
  
  keysToRemove.forEach(key => localStorage.removeItem(key));
  console.log('✅ Assessment data cleared');
};

/**
 * Clear only recommendation-related data (for changing selection)
 */
export const clearRecommendationData = () => {
  const keysToRemove = [
    'selectedPolicies',
    'generatedDocuments'
  ];
  
  keysToRemove.forEach(key => localStorage.removeItem(key));
  console.log('✅ Recommendation data cleared');
};

/**
 * Clear only generated documents (after download completion)
 */
export const clearGeneratedDocuments = () => {
  localStorage.removeItem('generatedDocuments');
  console.log('✅ Generated documents cleared');
};

/**
 * Check if workflow data exists
 */
export const hasWorkflowData = () => {
  return !!(
    localStorage.getItem('ismsAnswers') ||
    localStorage.getItem('recommendedPolicies') ||
    localStorage.getItem('recommendedProcedures') ||
    localStorage.getItem('selectedPolicies') ||
    localStorage.getItem('generatedDocuments')
  );
};

/**
 * Get workflow completion status
 */
export const getWorkflowStatus = () => {
  return {
    hasAssessment: !!localStorage.getItem('ismsAnswers'),
    hasRecommendations: !!(localStorage.getItem('recommendedPolicies') || localStorage.getItem('recommendedProcedures')),
    hasSelection: !!localStorage.getItem('selectedPolicies'),
    hasDocuments: !!localStorage.getItem('generatedDocuments')
  };
};
