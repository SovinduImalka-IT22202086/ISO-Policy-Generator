import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import organizationService from '../services/organizationService';

/**
 * Navigation guard to ensure users complete steps in order
 * Checks if prerequisites are met before allowing access to a step
 */
const useStepGuard = (currentStep, requiredStep = null) => {
  const navigate = useNavigate();

  useEffect(() => {
    const isOrgProfileComplete = (profile) => {
      if (!profile) return false;
      const name = profile.organizationName || profile.companyName || profile.name;
      const industry = profile.industry;
      const size = profile.size || profile.companySize;
      return Boolean(name && industry && size);
    };

    const ensureOrgProfileFromBackend = async () => {
      try {
        const res = await organizationService.getOrganizationProfile();
        const profile = res?.data?.profile || res?.data;
        if (isOrgProfileComplete(profile)) {
          try { localStorage.setItem('orgProfile', JSON.stringify(profile)); } catch (_) {}
          return true;
        }
      } catch (_) {}
      return false;
    };

    const checkPrerequisites = async () => {
      // Step 1: Organization - no prerequisites
      if (currentStep === 1) {
        return true;
      }

      // Step 2: Assessment - requires Organization Profile
      if (currentStep === 2) {
        const orgProfileRaw = localStorage.getItem('orgProfile');
        if (orgProfileRaw) {
          try {
            const cached = JSON.parse(orgProfileRaw);
            if (isOrgProfileComplete(cached)) return true;
          } catch (_) {}
        }
        // Fallback to backend check — if complete, auto-allow; otherwise redirect
        const ok = await ensureOrgProfileFromBackend();
        if (ok) return true;
        toast.error('⚠️ Please complete Organization Profile first');
        navigate('/organization');
        return false;
      }

      // Step 3: Recommendations - requires Assessment
      if (currentStep === 3) {
        // First check Organization
        let orgProfile = localStorage.getItem('orgProfile');
        if (!orgProfile) {
          const ok = await ensureOrgProfileFromBackend();
          if (!ok) {
            toast.error('⚠️ Please complete Organization Profile first');
            navigate('/organization');
            return false;
          }
          orgProfile = localStorage.getItem('orgProfile');
        }

        // Then check Assessment - must be submitted (has assessmentId)
        const assessmentId = localStorage.getItem('assessmentId');
        const assessmentResponseId = localStorage.getItem('assessmentResponseId');
        
        if (!assessmentId && !assessmentResponseId) {
          toast.error('⚠️ Please complete and submit Assessment first');
          navigate('/assessment');
          return false;
        }
      }

      // Step 4: Policy Builder - requires selected policies
      if (currentStep === 4) {
        // Check Organization
        let orgProfile = localStorage.getItem('orgProfile');
        if (!orgProfile) {
          const ok = await ensureOrgProfileFromBackend();
          if (!ok) {
            toast.error('⚠️ Please complete Organization Profile first');
            navigate('/organization');
            return false;
          }
          orgProfile = localStorage.getItem('orgProfile');
        }

        // Check Assessment - must be submitted
        const assessmentId = localStorage.getItem('assessmentId');
        if (!assessmentId && !localStorage.getItem('assessmentResponseId')) {
          toast.error('⚠️ Please complete and submit Assessment first');
          navigate('/assessment');
          return false;
        }

        // Check Recommendations
        const selectedPolicies = localStorage.getItem('selectedPolicies');
        if (!selectedPolicies) {
          toast.error('⚠️ Please select at least one policy from Recommendations');
          navigate('/recommendations');
          return false;
        }

        try {
          const policies = JSON.parse(selectedPolicies);
          if (!Array.isArray(policies) || policies.length === 0) {
            toast.error('⚠️ Please select at least one policy from Recommendations');
            navigate('/recommendations');
            return false;
          }
        } catch (e) {
          toast.error('⚠️ Please select at least one policy from Recommendations');
          navigate('/recommendations');
          return false;
        }
      }

      // Step 5: Download - requires generated policies
      if (currentStep === 5) {
        // Check Organization
        let orgProfile = localStorage.getItem('orgProfile');
        if (!orgProfile) {
          const ok = await ensureOrgProfileFromBackend();
          if (!ok) {
            toast.error('⚠️ Please complete Organization Profile first');
            navigate('/organization');
            return false;
          }
          orgProfile = localStorage.getItem('orgProfile');
        }

        // Check Assessment - must be submitted
        const assessmentId = localStorage.getItem('assessmentId');
        if (!assessmentId && !localStorage.getItem('assessmentResponseId')) {
          toast.error('⚠️ Please complete and submit Assessment first');
          navigate('/assessment');
          return false;
        }

        // Check Recommendations
        const selectedPolicies = localStorage.getItem('selectedPolicies');
        if (!selectedPolicies) {
          toast.error('⚠️ Please select policies and generate documents first');
          navigate('/recommendations');
          return false;
        }

        // Note: We can't easily check if policies were generated without backend call
        // But if they got here from policy builder, they should have generated docs
        // This is more of a soft check
      }

      return true;
    };

    (async () => { await checkPrerequisites(); })();
  }, [currentStep, navigate]);
};

export default useStepGuard;
