import React, { useEffect, useState } from 'react';
import { CheckCircle, Circle } from 'lucide-react';

const WorkflowProgress = ({ currentStep }) => {
  const steps = [
    { number: 1, name: 'Organization Profile', path: '/organization', storageKey: 'orgProfile' },
    { number: 2, name: 'Assessment', path: '/assessment', storageKey: 'assessment' },
    { number: 3, name: 'Recommendations', path: '/recommendations', storageKey: 'selectedPolicies' },
    { number: 4, name: 'Policy Builder', path: '/policy-builder', storageKey: 'generatedPolicies' },
    { number: 5, name: 'Download', path: '/downloads', storageKey: 'downloadedPolicies' }
  ];

  const currentStepNumber = typeof currentStep === 'number' 
    ? currentStep 
    : steps.findIndex(s => s.path === currentStep) + 1;

  // Check if each step is actually completed
  const [completedSteps, setCompletedSteps] = useState({});

  useEffect(() => {
    const checkCompletedSteps = () => {
      const completed = {};
      
      // Step 1: Organization Profile completed
      const orgProfile = localStorage.getItem('orgProfile');
      if (orgProfile) {
        try {
          const profile = JSON.parse(orgProfile);
          completed[1] = !!(profile.organizationName || profile.companyName || profile.name);
        } catch (e) {
          completed[1] = false;
        }
      }
      
      // Step 2: Assessment completed - must have assessmentId (from successful submission)
      // Only mark complete if assessment was actually submitted to backend
      const assessmentId = localStorage.getItem('assessmentId');
      const assessmentResponseId = localStorage.getItem('assessmentResponseId');
      completed[2] = !!(assessmentId || assessmentResponseId);
      
      // Step 3: Recommendations - policies selected
      const selectedPolicies = localStorage.getItem('selectedPolicies');
      if (selectedPolicies) {
        try {
          const policies = JSON.parse(selectedPolicies);
          completed[3] = Array.isArray(policies) && policies.length > 0;
        } catch (e) {
          completed[3] = false;
        }
      }
      
      // Step 4: Policy Builder - policies generated (at least visited)
      // This is completed when user moves to step 5
      completed[4] = currentStepNumber >= 5;
      
      // Step 5: Download - final step (completed when on this step)
      completed[5] = currentStepNumber === 5;
      
      setCompletedSteps(completed);
    };

    checkCompletedSteps();
    
    // Re-check when localStorage changes
    const interval = setInterval(checkCompletedSteps, 1000);
    return () => clearInterval(interval);
  }, [currentStepNumber]);

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      padding: '1.5rem',
      borderRadius: '0.75rem',
      marginBottom: '2rem',
      border: '1px solid #E5E7EB',
      boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)'
    }}>
      <div style={{
        fontSize: '0.875rem',
        fontWeight: '600',
        color: '#6B7280',
        marginBottom: '1rem',
        textTransform: 'uppercase',
        letterSpacing: '0.05em'
      }}>
        Policy Generation Workflow
      </div>
      
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative'
      }}>
        {/* Progress Line */}
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          right: '20px',
          height: '2px',
          backgroundColor: '#E5E7EB',
          zIndex: 0
        }}>
          <div style={{
            height: '100%',
            backgroundColor: '#10B981',
            width: `${(() => {
              // Calculate progress based on actual completed steps
              const completedCount = Object.values(completedSteps).filter(Boolean).length;
              return (completedCount / steps.length) * 100;
            })()}%`,
            transition: 'width 0.3s ease'
          }} />
        </div>

        {/* Step Circles */}
        {steps.map((step, index) => {
          // A step is only completed if it's actually been filled out
          const isCompleted = completedSteps[step.number] === true;
          const isCurrent = currentStepNumber === step.number;
          
          return (
            <div
              key={step.number}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flex: 1,
                position: 'relative',
                zIndex: 1
              }}
            >
              {/* Circle */}
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: isCompleted ? '#10B981' : isCurrent ? '#FFFFFF' : '#F3F4F6',
                border: isCurrent ? '3px solid #4F46E5' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.5rem',
                transition: 'all 0.3s ease',
                boxShadow: isCurrent ? '0 0 0 4px rgba(79, 70, 229, 0.1)' : 'none'
              }}>
                {isCompleted ? (
                  <CheckCircle style={{ width: '24px', height: '24px', color: '#FFFFFF' }} />
                ) : (
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: isCurrent ? '#4F46E5' : '#9CA3AF'
                  }}>
                    {step.number}
                  </span>
                )}
              </div>

              {/* Label */}
              <div style={{
                fontSize: '0.75rem',
                fontWeight: isCurrent ? '600' : '500',
                color: isCurrent ? '#111827' : '#6B7280',
                textAlign: 'center',
                maxWidth: '120px',
                lineHeight: '1.2'
              }}>
                {step.name}
              </div>

              {/* Current Step Indicator */}
              {isCurrent && (
                <div style={{
                  marginTop: '0.25rem',
                  fontSize: '0.625rem',
                  fontWeight: '600',
                  color: '#4F46E5',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Current
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Helper Text */}
      <div style={{
        marginTop: '1.5rem',
        padding: '0.75rem 1rem',
        backgroundColor: completedSteps[currentStepNumber] ? '#F0FDF4' : '#FEF3C7',
        borderRadius: '0.5rem',
        border: completedSteps[currentStepNumber] ? '1px solid #BBF7D0' : '1px solid #FDE68A'
      }}>
        <div style={{
          fontSize: '0.875rem',
          color: completedSteps[currentStepNumber] ? '#166534' : '#92400E',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          {completedSteps[currentStepNumber] ? (
            <CheckCircle style={{ width: '16px', height: '16px' }} />
          ) : (
            <Circle style={{ width: '16px', height: '16px' }} />
          )}
          <span>
            <strong>Step {currentStepNumber} of {steps.length}:</strong> {steps[currentStepNumber - 1]?.name}
            {completedSteps[currentStepNumber] ? ' ✓ Completed' : ' - In Progress'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default WorkflowProgress;
