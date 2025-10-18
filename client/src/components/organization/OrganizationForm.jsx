import React, { useState } from 'react';
import IndustrySelector from './IndustrySelector';
import RegulationPicker from './RegulationPicker';
import { useOrganization } from '../../context/OrganizationContext';

const OrganizationForm = ({ onSubmit, data = {} }) => {
  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    employeeCount: '',
    countries: [],
    cloudProviders: [],
    onPrem: false,
    regulations: ['ISO27001:2022'] // ISO 27001 is always included
  });

  // If parent passed initial data, merge it once
  React.useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      setFormData(prev => ({ ...prev, ...data }));
    }
  }, [data]);

  const [currentStep, setCurrentStep] = useState(1);

  // submission state
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const { updateOrganization } = useOrganization();

  const employeeSizes = [
    { value: '1-10', label: '1-10 employees', description: 'Startup/Small business' },
    { value: '11-50', label: '11-50 employees', description: 'Growing company' },
    { value: '51-200', label: '51-200 employees', description: 'Medium enterprise' },
    { value: '201-500', label: '201-500 employees', description: 'Large organization' },
    { value: '500+', label: '500+ employees', description: 'Enterprise corporation' }
  ];

  const cloudProviders = [
    { id: 'AWS', name: 'Amazon Web Services' },
    { id: 'Azure', name: 'Microsoft Azure' },
    { id: 'GCP', name: 'Google Cloud Platform' },
    { id: 'Other', name: 'Other Cloud Provider' }
  ];

  const countries = [
    { code: 'US', name: 'United States' },
    { code: 'CA', name: 'Canada' },
    { code: 'UK', name: 'United Kingdom' },
    { code: 'EU', name: 'European Union' },
    { code: 'AU', name: 'Australia' },
    { code: 'LK', name: 'Sri Lanka' },
    { code: 'IN', name: 'India' },
    { code: 'SG', name: 'Singapore' }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleRegulationsChange = (regulations) => {
    setFormData(prev => ({
      ...prev,
      regulations: ['ISO27001:2022', ...regulations.filter(r => r !== 'ISO27001:2022')]
    }));
  };

  const handleCountryToggle = (countryCode) => {
    setFormData(prev => ({
      ...prev,
      countries: prev.countries.includes(countryCode)
        ? prev.countries.filter(c => c !== countryCode)
        : [...prev.countries, countryCode]
    }));
  };

  const handleCloudProviderToggle = (provider) => {
    setFormData(prev => ({
      ...prev,
      cloudProviders: prev.cloudProviders.includes(provider)
        ? prev.cloudProviders.filter(p => p !== provider)
        : [...prev.cloudProviders, provider]
    }));
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.name.trim() && formData.employeeCount;
      case 2:
        return formData.industry;
      case 3:
        return formData.countries.length > 0;
      default:
        return true;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // prefer prop callback if provided (parent may handle navigation); otherwise use context
    (async () => {
      setServerError(null);
      setSubmitting(true);
      try {
        if (onSubmit) {
          await onSubmit(formData);
        } else {
          // fallback to context update which persists to backend
          if (typeof updateOrganization === 'function') {
            await updateOrganization(formData);
          }
        }
      } catch (err) {
        console.error('Failed to save organization:', err);
        setServerError(err?.message || 'Failed to save organization profile');
      } finally {
        setSubmitting(false);
      }
    })();
  };

  const renderStep1 = () => (
    <div>
      <div style={{
        marginBottom: '32px'
      }}>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '700',
          color: '#111827',
          marginBottom: '8px'
        }}>
          Company Information
        </h2>
        <p style={{
          fontSize: '16px',
          color: '#6B7280'
        }}>
          Tell us about your organization
        </p>
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        <div>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Company Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="Enter your company name"
            style={{
              width: '100%',
              padding: '12px 16px',
              border: '2px solid #E5E7EB',
              borderRadius: '8px',
              fontSize: '16px',
              transition: 'border-color 0.2s ease'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#4F46E5';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#E5E7EB';
            }}
          />
        </div>

        <div>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '12px'
          }}>
            Employee Count *
          </label>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '12px'
          }}>
            {employeeSizes.map((size) => (
              <div
                key={size.value}
                onClick={() => handleInputChange('employeeCount', size.value)}
                style={{
                  border: formData.employeeCount === size.value ? '2px solid #4F46E5' : '2px solid #E5E7EB',
                  borderRadius: '8px',
                  padding: '16px',
                  cursor: 'pointer',
                  backgroundColor: formData.employeeCount === size.value ? '#EEF2FF' : '#FFFFFF',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (formData.employeeCount !== size.value) {
                    e.currentTarget.style.borderColor = '#4F46E5';
                  }
                }}
                onMouseLeave={(e) => {
                  if (formData.employeeCount !== size.value) {
                    e.currentTarget.style.borderColor = '#E5E7EB';
                  }
                }}
              >
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '4px'
                }}>
                  {size.label}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#6B7280'
                }}>
                  {size.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div>
      <div style={{
        marginBottom: '32px'
      }}>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '700',
          color: '#111827',
          marginBottom: '8px'
        }}>
          Industry & Regulations
        </h2>
        <p style={{
          fontSize: '16px',
          color: '#6B7280'
        }}>
          Select your industry and applicable regulations
        </p>
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '32px'
      }}>
        <IndustrySelector
          selectedIndustry={formData.industry}
          onIndustryChange={(industry) => handleInputChange('industry', industry)}
        />
        
        <RegulationPicker
          selectedRegulations={formData.regulations}
          onRegulationsChange={handleRegulationsChange}
        />
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div>
      <div style={{
        marginBottom: '32px'
      }}>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '700',
          color: '#111827',
          marginBottom: '8px'
        }}>
          Infrastructure & Geography
        </h2>
        <p style={{
          fontSize: '16px',
          color: '#6B7280'
        }}>
          Tell us about your infrastructure and operating regions
        </p>
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '32px'
      }}>
        <div>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '16px'
          }}>
            Operating Countries/Regions *
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '12px'
          }}>
            {countries.map((country) => (
              <div
                key={country.code}
                onClick={() => handleCountryToggle(country.code)}
                style={{
                  border: formData.countries.includes(country.code) ? '2px solid #4F46E5' : '2px solid #E5E7EB',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  cursor: 'pointer',
                  backgroundColor: formData.countries.includes(country.code) ? '#EEF2FF' : '#FFFFFF',
                  textAlign: 'center',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (!formData.countries.includes(country.code)) {
                    e.currentTarget.style.borderColor = '#4F46E5';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!formData.countries.includes(country.code)) {
                    e.currentTarget.style.borderColor = '#E5E7EB';
                  }
                }}
              >
                <div style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#111827'
                }}>
                  {country.name}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#6B7280',
                  marginTop: '2px'
                }}>
                  {country.code}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '16px'
          }}>
            Cloud Infrastructure
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '12px',
            marginBottom: '20px'
          }}>
            {cloudProviders.map((provider) => (
              <div
                key={provider.id}
                onClick={() => handleCloudProviderToggle(provider.id)}
                style={{
                  border: formData.cloudProviders.includes(provider.id) ? '2px solid #4F46E5' : '2px solid #E5E7EB',
                  borderRadius: '8px',
                  padding: '16px',
                  cursor: 'pointer',
                  backgroundColor: formData.cloudProviders.includes(provider.id) ? '#EEF2FF' : '#FFFFFF',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (!formData.cloudProviders.includes(provider.id)) {
                    e.currentTarget.style.borderColor = '#4F46E5';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!formData.cloudProviders.includes(provider.id)) {
                    e.currentTarget.style.borderColor = '#E5E7EB';
                  }
                }}
              >
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#111827'
                }}>
                  {provider.name}
                </div>
              </div>
            ))}
          </div>

          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            cursor: 'pointer',
            padding: '12px 16px',
            border: '2px solid #E5E7EB',
            borderRadius: '8px',
            backgroundColor: formData.onPrem ? '#EEF2FF' : '#FFFFFF'
          }}>
            <input
              type="checkbox"
              checked={formData.onPrem}
              onChange={(e) => handleInputChange('onPrem', e.target.checked)}
              style={{
                width: '16px',
                height: '16px'
              }}
            />
            <div>
              <div style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#111827'
              }}>
                On-premises Infrastructure
              </div>
              <div style={{
                fontSize: '12px',
                color: '#6B7280'
              }}>
                We maintain physical servers or data centers
              </div>
            </div>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{
      maxWidth: '800px',
      margin: '0 auto',
      backgroundColor: '#FFFFFF',
      borderRadius: '16px',
      padding: '32px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
    }}>
      {/* Progress Bar */}
      <div style={{
        marginBottom: '32px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '8px'
        }}>
          {[1, 2, 3].map(step => (
            <div
              key={step}
              style={{
                textAlign: 'center',
                flex: 1,
                position: 'relative'
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: currentStep >= step ? '#4F46E5' : '#E5E7EB',
                color: currentStep >= step ? '#FFFFFF' : '#9CA3AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '600',
                fontSize: '14px',
                margin: '0 auto 8px auto'
              }}>
                {step}
              </div>
              <div style={{
                fontSize: '12px',
                color: currentStep >= step ? '#4F46E5' : '#9CA3AF',
                fontWeight: '500'
              }}>
                {step === 1 && 'Company Info'}
                {step === 2 && 'Industry & Regs'}
                {step === 3 && 'Infrastructure'}
              </div>
              
              {step < 3 && (
                <div style={{
                  position: 'absolute',
                  top: '16px',
                  left: 'calc(50% + 16px)',
                  right: 'calc(-50% + 16px)',
                  height: '2px',
                  backgroundColor: currentStep > step ? '#4F46E5' : '#E5E7EB'
                }} />
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '32px',
          paddingTop: '24px',
          borderTop: '1px solid #E5E7EB'
        }}>
          <button
            type="button"
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            style={{
              padding: '12px 24px',
              border: '2px solid #E5E7EB',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
              color: '#374151',
              fontWeight: '500',
              cursor: currentStep === 1 ? 'not-allowed' : 'pointer',
              opacity: currentStep === 1 ? 0.5 : 1
            }}
          >
            Previous
          </button>

          <div style={{ flex: 1, textAlign: 'center' }}>
            {serverError && (
              <div style={{ color: '#DC2626', marginBottom: 8 }}>{serverError}</div>
            )}
          </div>

          {currentStep < 3 ? (
            <button
              type="button"
              onClick={() => setCurrentStep(prev => prev + 1)}
              disabled={!isStepValid() || submitting}
              style={{
                padding: '12px 24px',
                backgroundColor: isStepValid() && !submitting ? '#4F46E5' : '#9CA3AF',
                color: '#FFFFFF',
                fontWeight: '500',
                borderRadius: '8px',
                border: 'none',
                cursor: isStepValid() && !submitting ? 'pointer' : 'not-allowed'
              }}
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '12px 24px',
                backgroundColor: submitting ? '#047857' : '#059669',
                color: '#FFFFFF',
                fontWeight: '500',
                borderRadius: '8px',
                border: 'none',
                cursor: submitting ? 'not-allowed' : 'pointer'
              }}
            >
              {submitting ? 'Saving…' : 'Complete Profile & Continue to Assessment'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default OrganizationForm;