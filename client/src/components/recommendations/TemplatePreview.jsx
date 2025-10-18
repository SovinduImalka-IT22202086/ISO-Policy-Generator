import React from 'react';
import { X, Download, FileText, CheckCircle } from 'lucide-react';

const TemplatePreview = ({ template, onClose, onSelect }) => {
  const sampleContent = `# ${template.title}

## 1. Purpose
This policy establishes the framework for information security management.

## 2. Scope
This policy applies to all employees, contractors, and third parties.

## 3. Policy Statement
Management is committed to implementing and maintaining an effective Information Security Management System (ISMS).

## 4. Responsibilities

## 5. Review Cycle
This policy will be reviewed annually or when significant changes occur.


*This is a preview of the template. The actual document will include your organization-specific details and variables.*`;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '900px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '24px',
          borderBottom: '1px solid #E5E7EB'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <FileText style={{ width: '24px', height: '24px', color: '#4F46E5' }} />
            <div>
              <h2 style={{
                fontSize: '20px',
                fontWeight: '600',
                color: '#111827',
                margin: 0
              }}>
                {template.title}
              </h2>
              <p style={{
                fontSize: '14px',
                color: '#6B7280',
                margin: 0
              }}>
                Template Preview
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              padding: '8px',
              border: 'none',
              backgroundColor: 'transparent',
              borderRadius: '6px',
              cursor: 'pointer',
              color: '#6B7280'
            }}
          >
            <X style={{ width: '20px', height: '20px' }} />
          </button>
        </div>

        {/* Content */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: '24px'
        }}>
          <div style={{
            backgroundColor: '#F9FAFB',
            borderRadius: '8px',
            padding: '24px',
            fontFamily: 'system-ui, sans-serif',
            lineHeight: '1.6',
            color: '#374151'
          }}>
            <pre style={{
              whiteSpace: 'pre-wrap',
              fontSize: '14px',
              margin: 0
            }}>
              {sampleContent}
            </pre>
          </div>

          {/* Template Details */}
          <div style={{
            marginTop: '24px',
            padding: '20px',
            backgroundColor: '#F0F9FF',
            borderRadius: '8px',
            border: '1px solid #BAE6FD'
          }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#0369A1',
              marginBottom: '12px'
            }}>
              Template Information
            </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px'
            }}>
              <div>
                <div style={{
                  fontSize: '12px',
                  color: '#6B7280',
                  marginBottom: '4px'
                }}>
                  Type
                </div>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#374151'
                }}>
                  {template.type || 'Policy Document'}
                </div>
              </div>

              <div>
                <div style={{
                  fontSize: '12px',
                  color: '#6B7280',
                  marginBottom: '4px'
                }}>
                  Format
                </div>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#374151'
                }}>
                  PDF, DOCX, Markdown
                </div>
              </div>

              {template.variables && (
                <div>
                  <div style={{
                    fontSize: '12px',
                    color: '#6B7280',
                    marginBottom: '4px'
                  }}>
                    Customizable Fields
                  </div>
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '4px'
                  }}>
                    {template.variables.slice(0, 3).map((variable, index) => (
                      <span
                        key={index}
                        style={{
                          fontSize: '12px',
                          padding: '2px 6px',
                          backgroundColor: '#FFFFFF',
                          color: '#4F46E5',
                          borderRadius: '4px',
                          border: '1px solid #C7D2FE'
                        }}
                      >
                        {variable}
                      </span>
                    ))}
                    {template.variables.length > 3 && (
                      <span style={{
                        fontSize: '12px',
                        color: '#6B7280'
                      }}>
                        +{template.variables.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '24px',
          borderTop: '1px solid #E5E7EB',
          backgroundColor: '#F9FAFB'
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '10px 20px',
              border: '1px solid #D1D5DB',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
              color: '#374151',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              style={{
                padding: '10px 20px',
                border: '1px solid #D1D5DB',
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                color: '#374151',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Download style={{ width: '16px', height: '16px' }} />
              Download Sample
            </button>

            <button
              onClick={onSelect}
              style={{
                padding: '10px 20px',
                border: 'none',
                borderRadius: '8px',
                backgroundColor: '#059669',
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <CheckCircle style={{ width: '16px', height: '16px' }} />
              Select Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplatePreview;