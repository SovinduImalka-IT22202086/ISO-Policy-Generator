import React from 'react';

const RegulationPicker = ({ selectedRegulations, onRegulationsChange }) => {
  const regulations = [
    {
      id: 'ISO27001:2022',
      name: 'ISO 27001:2022',
      description: 'Information security management system',
      category: 'framework',
      mandatory: true
    },
    {
      id: 'HIPAA',
      name: 'HIPAA',
      description: 'Health Insurance Portability and Accountability Act',
      category: 'healthcare',
      regions: ['US']
    },
    {
      id: 'PCI-DSS',
      name: 'PCI DSS',
      description: 'Payment Card Industry Data Security Standard',
      category: 'finance',
      regions: ['Global']
    },
    {
      id: 'GDPR',
      name: 'GDPR',
      description: 'General Data Protection Regulation',
      category: 'privacy',
      regions: ['EU', 'EEA']
    },
    {
      id: 'SOX',
      name: 'SOX',
      description: 'Sarbanes-Oxley Act',
      category: 'finance',
      regions: ['US']
    },
    {
      id: 'FERPA',
      name: 'FERPA',
      description: 'Family Educational Rights and Privacy Act',
      category: 'education',
      regions: ['US']
    },
    {
      id: 'CCPA',
      name: 'CCPA',
      description: 'California Consumer Privacy Act',
      category: 'privacy',
      regions: ['US-CA']
    },
    {
      id: 'PIPEDA',
      name: 'PIPEDA',
      description: 'Personal Information Protection Act',
      category: 'privacy',
      regions: ['CA']
    }
  ];

  const toggleRegulation = (regulationId) => {
    const newSelection = selectedRegulations.includes(regulationId)
      ? selectedRegulations.filter(id => id !== regulationId)
      : [...selectedRegulations, regulationId];
    onRegulationsChange(newSelection);
  };

  const getCategoryColor = (category) => {
    const colors = {
      framework: '#4F46E5',
      healthcare: '#DC2626',
      finance: '#059669',
      privacy: '#7C3AED',
      education: '#EA580C'
    };
    return colors[category] || '#6B7280';
  };

  return (
    <div style={{
      padding: '0'
    }}>
      <div style={{
        marginBottom: '24px'
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: '#374151',
          marginBottom: '8px'
        }}>
          Applicable Regulations & Standards
        </h3>
        <p style={{
          fontSize: '14px',
          color: '#6B7280'
        }}>
          Select all regulations that apply to your organization. ISO 27001:2022 is included by default.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '12px',
        marginBottom: '20px'
      }}>
        {regulations.map((regulation) => {
          const isSelected = selectedRegulations.includes(regulation.id);
          const isMandatory = regulation.mandatory;
          
          return (
            <div
              key={regulation.id}
              onClick={() => !isMandatory && toggleRegulation(regulation.id)}
              style={{
                border: isSelected ? '2px solid #4F46E5' : '2px solid #E5E7EB',
                borderRadius: '8px',
                padding: '16px',
                cursor: isMandatory ? 'not-allowed' : 'pointer',
                backgroundColor: isSelected ? '#EEF2FF' : '#FFFFFF',
                opacity: isMandatory ? 0.7 : 1,
                position: 'relative',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (!isMandatory) {
                  e.currentTarget.style.borderColor = '#4F46E5';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isMandatory && !isSelected) {
                  e.currentTarget.style.borderColor = '#E5E7EB';
                }
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}>
                {!isMandatory && (
                  <div style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid #D1D5DB',
                    borderRadius: '4px',
                    backgroundColor: isSelected ? '#4F46E5' : '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    {isSelected && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                        <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                )}
                
                <div style={{
                  flex: '1'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '4px'
                  }}>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#111827'
                    }}>
                      {regulation.name}
                    </div>
                    
                    <span style={{
                      fontSize: '10px',
                      padding: '2px 6px',
                      backgroundColor: getCategoryColor(regulation.category),
                      color: 'white',
                      borderRadius: '4px',
                      fontWeight: '500'
                    }}>
                      {regulation.category}
                    </span>
                    
                    {isMandatory && (
                      <span style={{
                        fontSize: '10px',
                        padding: '2px 6px',
                        backgroundColor: '#FEF3C7',
                        color: '#92400E',
                        borderRadius: '4px',
                        fontWeight: '500'
                      }}>
                        Required
                      </span>
                    )}
                  </div>
                  
                  <div style={{
                    fontSize: '12px',
                    color: '#6B7280',
                    lineHeight: '1.4',
                    marginBottom: '8px'
                  }}>
                    {regulation.description}
                  </div>
                  
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <span style={{
                      fontSize: '10px',
                      color: '#6B7280'
                    }}>
                      Regions:
                    </span>
                    {regulation.regions.map(region => (
                      <span
                        key={region}
                        style={{
                          fontSize: '10px',
                          padding: '1px 4px',
                          backgroundColor: '#F3F4F6',
                          color: '#374151',
                          borderRadius: '2px'
                        }}
                      >
                        {region}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedRegulations.length > 0 && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: '#F0F9FF',
          border: '1px solid #BAE6FD',
          borderRadius: '8px'
        }}>
          <div style={{
            fontSize: '14px',
            color: '#0369A1',
            fontWeight: '500',
            marginBottom: '4px'
          }}>
            Selected Regulations: {selectedRegulations.length}
          </div>
          <div style={{
            fontSize: '12px',
            color: '#0369A1'
          }}>
            {selectedRegulations.map(id => regulations.find(r => r.id === id)?.name).join(', ')}
          </div>
        </div>
      )}
    </div>
  );
};

export default RegulationPicker;