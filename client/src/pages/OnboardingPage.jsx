import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { OrganizationContext } from '../context/OrganizationContext';
import organizationService from '../services/organizationService';
import OrganizationForm from '../components/organization/OrganizationForm';
import Button from '../components/common/Button';
import ProgressBar from '../components/assessment/ProgressBar';
import toast from 'react-hot-toast';

const OnboardingPage = () => {
  const navigate = useNavigate();
  const { updateOrganization } = useContext(OrganizationContext);
  const [currentStep, setCurrentStep] = useState(1);
  const [isCheckingProfile, setIsCheckingProfile] = useState(true);
  const [formData, setFormData] = useState({
    // Step 1: Organization Details
    companyName: '',
    companySize: '',
    industry: '',
    country: '',
    email: '',
    
    // Step 2: Industry Specifics
    subIndustry: '',
    dataSensitivity: 'medium', // low, medium, high, critical
    complianceRequirements: [],
    
    // Step 3: Regulatory Framework
    additionalRegulations: [],
    existingCertifications: [],
    targetCertificationDate: '',
    budgetRange: ''
  });

  const steps = [
    { number: 1, title: 'Organization Details', description: 'Tell us about your company' },
    { number: 2, title: 'Industry Profile', description: 'Define your business context' },
    { number: 3, title: 'Compliance Goals', description: 'Set your security objectives' }
  ];

  const handleFormUpdate = (stepData) => {
    setFormData(prev => ({
      ...prev,
      ...stepData
    }));
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      handleOnboardingComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Check if organization profile already exists on mount
  useEffect(() => {
    const checkExistingProfile = async () => {
      setIsCheckingProfile(true);
      try {
        // Try to get existing profile from backend
        const result = await organizationService.getOrganizationProfile();
        
        if (result.success && result.data) {
          const profile = result.data.profile || result.data;
          
          // Check if profile is complete (has required fields)
          const isComplete = profile && 
            profile.organizationName && 
            profile.industry && 
            profile.companySize;
          
          if (isComplete) {
            // Show message and redirect
            toast.success('You have already completed your organization profile.', {
              duration: 3000,
              icon: '✓'
            });
            
            // Redirect after a short delay
            setTimeout(() => {
              navigate('/assessment', { replace: true });
            }, 1500);
            return;
          }
        }
        
        // No profile or incomplete - allow form to render
        setIsCheckingProfile(false);
      } catch (error) {
        console.error('Error checking profile:', error);
        // Allow form to render on error
        setIsCheckingProfile(false);
      }
    };

    checkExistingProfile();
  }, [navigate]);

  const handleOnboardingComplete = async () => {
    try {
      // Save organization data to context and backend
      await updateOrganization(formData);
      
      // Navigate to assessment page
      navigate('/assessment');
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
      toast.error('Failed to save organization profile. Please try again.');
    }
  };

  // Show loading state while checking profile
  if (isCheckingProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking your profile...</p>
        </div>
      </div>
    );
  }

  const renderStepContent = () => (
    <OrganizationForm
      data={formData}
      onSubmit={async (payload) => {
        try {
          await updateOrganization(payload);
          navigate('/assessment');
        } catch (err) {
          console.error('Failed to save organization', err);
        }
      }}
    />
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to ISO 27001 Compliance
          </h1>
          <p className="text-lg text-gray-600">
            Let's set up your organization profile to generate customized policies
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <ProgressBar
            currentStep={currentStep}
            totalSteps={steps.length}
            steps={steps}
          />
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {renderStepContent()}
        </div>

        {/* Quick Navigation Dots */}
        <div className="flex justify-center mt-6 space-x-2">
          {steps.map((step) => (
            <button
              key={step.number}
              onClick={() => setCurrentStep(step.number)}
              className={`w-3 h-3 rounded-full transition-colors ${
                currentStep === step.number
                  ? 'bg-blue-600'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Go to step ${step.number}: ${step.title}`}
            />
          ))}
        </div>

        {/* Help Text */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500">
            Need help? Contact our compliance experts at{' '}
            <a href="mailto:support@iso27001-generator.com" className="text-blue-600 hover:underline">
              support@iso27001-generator.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;