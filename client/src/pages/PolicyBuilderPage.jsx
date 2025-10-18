import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, FileText, CheckSquare, Sparkles, Shield, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import WorkflowProgress from '../components/common/WorkflowProgress';
import { clearGeneratedDocuments } from '../utils/workflowCleanup';
import { useAuth } from '../context/AuthContext';
import documentService from '../services/documentService';

const PolicyBuilderPage = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [selectedPolicies, setSelectedPolicies] = useState([]);
  const [policiesToGenerate, setPoliciesToGenerate] = useState([]);
  // No session-expired modal; we'll auto-redirect on 401

  useEffect(() => {
    const stored = localStorage.getItem('selectedPolicies');
    if (stored) {
      const policies = JSON.parse(stored);
      setSelectedPolicies(policies);
      setPoliciesToGenerate(policies.map(p => p.id));
    } else {
      navigate('/recommendations');
    }
  }, [navigate]);

  const togglePolicy = (policyId) => {
    setPoliciesToGenerate(prev =>
      prev.includes(policyId)
        ? prev.filter(id => id !== policyId)
        : [...prev, policyId]
    );
  };

  const handleGenerate = async (format) => {
    if (policiesToGenerate.length === 0) {
      toast.error('Please select at least one policy to generate');
      return;
    }

    const payload = {
      policies: policiesToGenerate.map(policyId => {
        const policy = selectedPolicies.find(p => p.id === policyId);
        return {
          id: policy.id,
          name: policy.name,
          type: policy.type
        };
      }),
      variables: {
        orgName: 'Your Organization',
        address: '',
        dpo: 'Data Protection Officer',
        dpoEmail: '',
        effectiveDate: new Date().toISOString().split('T')[0]
      },
      format: format
    };

    console.log('=== Document Generation Started ===');
    console.log('Payload:', JSON.stringify(payload, null, 2));

    try {
      toast.loading('Generating documents...', { id: 'generate' });

      const result = await documentService.generateDocuments(payload);
      if (!result.success) {
        if (result.error?.status === 401) {
          logout();
          navigate('/auth/login');
          toast.error('Please login again', { id: 'generate' });
          return;
        }
        throw new Error(result.error?.message || 'Failed to generate documents');
      }

      const data = result.data;
      console.log('Generated documents response:', data);
      console.log('Documents to store:', data.documents);

      toast.success('Documents generated successfully!', { id: 'generate' });
      localStorage.setItem('generatedDocuments', JSON.stringify(data.documents));
      navigate('/downloads');

    } catch (error) {
      console.error('Document generation error:', error);
      console.error('Payload sent:', payload);
      toast.error(error.message || 'Failed to generate documents', { id: 'generate' });
    }
  };

  const groupedPolicies = selectedPolicies.reduce((acc, policy) => {
    if (!acc[policy.type]) acc[policy.type] = [];
    acc[policy.type].push(policy);
    return acc;
  }, {});

  return (
    <>
  {/* Auth errors are handled by auto-redirect; no session-expired modal */}
      <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#F9FAFB',
      padding: '2rem' 
    }}>
      <div style={{ maxWidth: '80rem', margin: '0 auto' }}>
        <WorkflowProgress currentStep={4} />
        {/* Header */}
        <div style={{ marginBottom: '1.5rem' }}>
          <button
            onClick={() => {
              clearGeneratedDocuments();
              navigate('/recommendations');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#6B7280',
              background: 'none',
              border: 'none',
              padding: '0',
              cursor: 'pointer',
              fontSize: '0.875rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.color = '#111827';
            }}
            onMouseLeave={(e) => {
              e.target.style.color = '#6B7280';
            }}
          >
            <ArrowLeft size={18} />
            ← Back to Recommendations
          </button>
        </div>

        {/* Header Section */}
        <div style={{
          background: 'white',
          borderRadius: '0.5rem',
          padding: '2rem',
          marginBottom: '1.5rem',
          border: '1px solid #E5E7EB'
        }}>
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ 
              fontSize: '1.875rem', 
              fontWeight: '700', 
              margin: 0,
              marginBottom: '0.5rem',
              color: '#111827'
            }}>
              Policy Builder
            </h1>
            <p style={{ 
              fontSize: '0.875rem', 
              color: '#6B7280', 
              margin: 0
            }}>
              Generate your ISO 27001 compliance documentation
            </p>
          </div>

          {/* Stats Cards */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '1rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{
              background: 'white',
              padding: '1.25rem',
              borderRadius: '0.5rem',
              border: '1px solid #E5E7EB',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '0.25rem', color: '#111827' }}>
                {selectedPolicies.length}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Available Policies</div>
            </div>
            <div style={{
              background: 'white',
              padding: '1.25rem',
              borderRadius: '0.5rem',
              border: '1px solid #E5E7EB',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '0.25rem', color: '#111827' }}>
                {policiesToGenerate.length}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Selected for Generation</div>
            </div>
            <div style={{
              background: 'white',
              padding: '1.25rem',
              borderRadius: '0.5rem',
              border: '1px solid #E5E7EB',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '0.25rem', color: '#111827' }}>
                3
              </div>
              <div style={{ fontSize: '0.75rem', color: '#6B7280' }}>Export Formats</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '0.75rem'
          }}>
            <button
              onClick={() => handleGenerate('pdf')}
              disabled={policiesToGenerate.length === 0}
              style={{
                padding: '0.625rem 1rem',
                background: policiesToGenerate.length === 0 ? '#F3F4F6' : '#3B82F6',
                color: policiesToGenerate.length === 0 ? '#9CA3AF' : 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: policiesToGenerate.length === 0 ? 'not-allowed' : 'pointer',
                fontWeight: '600',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                if (policiesToGenerate.length > 0) {
                  e.target.style.background = '#2563EB';
                }
              }}
              onMouseLeave={(e) => {
                if (policiesToGenerate.length > 0) {
                  e.target.style.background = '#3B82F6';
                }
              }}
            >
              <Download size={18} />
              PDF Format
            </button>
            <button
              onClick={() => handleGenerate('docx')}
              disabled={policiesToGenerate.length === 0}
              style={{
                padding: '0.625rem 1rem',
                background: policiesToGenerate.length === 0 ? '#F3F4F6' : '#3B82F6',
                color: policiesToGenerate.length === 0 ? '#9CA3AF' : 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: policiesToGenerate.length === 0 ? 'not-allowed' : 'pointer',
                fontWeight: '600',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                if (policiesToGenerate.length > 0) {
                  e.target.style.background = '#2563EB';
                }
              }}
              onMouseLeave={(e) => {
                if (policiesToGenerate.length > 0) {
                  e.target.style.background = '#3B82F6';
                }
              }}
            >
              <Download size={18} />
              DOCX Format
            </button>
            <button
              onClick={() => handleGenerate('zip')}
              disabled={policiesToGenerate.length === 0}
              style={{
                padding: '0.625rem 1rem',
                background: policiesToGenerate.length === 0 ? '#F3F4F6' : '#3B82F6',
                color: policiesToGenerate.length === 0 ? '#9CA3AF' : 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: policiesToGenerate.length === 0 ? 'not-allowed' : 'pointer',
                fontWeight: '600',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                if (policiesToGenerate.length > 0) {
                  e.target.style.background = '#2563EB';
                }
              }}
              onMouseLeave={(e) => {
                if (policiesToGenerate.length > 0) {
                  e.target.style.background = '#3B82F6';
                }
              }}
            >
              <Download size={18} />
              ZIP Bundle
            </button>
          </div>
        </div>

        {/* Policy Selection Section */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          border: '1px solid #E5E7EB'
        }}>
          <div style={{ 
            marginBottom: '1.25rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid #E5E7EB'
          }}>
            <h2 style={{ 
              fontSize: '1.125rem', 
              fontWeight: '600', 
              margin: 0,
              marginBottom: '0.25rem',
              color: '#111827'
            }}>
              Select Policies to Generate
            </h2>
            <p style={{ fontSize: '0.875rem', color: '#6B7280', margin: 0 }}>
              Choose which policies to include in your documentation package
            </p>
          </div>

          {/* Select All Toggle */}
          <div style={{
            padding: '0.75rem',
            background: '#F9FAFB',
            borderRadius: '0.375rem',
            marginBottom: '1rem',
            border: '1px solid #E5E7EB'
          }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={policiesToGenerate.length === selectedPolicies.length}
                onChange={(e) => {
                  if (e.target.checked) {
                    setPoliciesToGenerate(selectedPolicies.map(p => p.id));
                    toast.success('All policies selected');
                  } else {
                    setPoliciesToGenerate([]);
                    toast.info('All policies deselected');
                  }
                }}
                style={{ 
                  width: '1.125rem', 
                  height: '1.125rem', 
                  cursor: 'pointer',
                  accentColor: '#3B82F6'
                }}
              />
              <span style={{ 
                fontWeight: '500', 
                fontSize: '0.875rem', 
                color: '#111827',
                flex: 1
              }}>
                Select All Policies
              </span>
              <span style={{
                fontSize: '0.75rem',
                color: '#6B7280',
                fontWeight: '500'
              }}>
                {policiesToGenerate.length} / {selectedPolicies.length}
              </span>
            </label>
          </div>

          {/* Policy Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '0.75rem' }}>
            {Object.entries(groupedPolicies).map(([type, policies]) => (
              policies.map(policy => {
                const isSelected = policiesToGenerate.includes(policy.id);
                const priorityColors = {
                  high: '#EF4444',
                  medium: '#F59E0B',
                  low: '#10B981'
                };
                
                return (
                  <label
                    key={policy.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      padding: '1rem',
                      background: isSelected ? '#EFF6FF' : 'white',
                      border: `1px solid ${isSelected ? '#3B82F6' : '#E5E7EB'}`,
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.borderColor = '#D1D5DB';
                        e.currentTarget.style.background = '#F9FAFB';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.borderColor = '#E5E7EB';
                        e.currentTarget.style.background = 'white';
                      }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'start', gap: '0.625rem' }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {
                          togglePolicy(policy.id);
                          toast.success(isSelected ? 'Policy removed' : 'Policy added');
                        }}
                        style={{ 
                          width: '1.125rem', 
                          height: '1.125rem', 
                          cursor: 'pointer', 
                          marginTop: '0.125rem',
                          accentColor: '#3B82F6'
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
                          <FileText size={16} color={isSelected ? '#3B82F6' : '#6B7280'} />
                          <span style={{
                            fontSize: '0.625rem',
                            padding: '0.125rem 0.375rem',
                            backgroundColor: '#F3F4F6',
                            color: '#6B7280',
                            borderRadius: '0.25rem',
                            fontWeight: '500',
                            textTransform: 'uppercase'
                          }}>
                            {type}
                          </span>
                        </div>
                        <p style={{
                          fontSize: '0.875rem',
                          fontWeight: '600',
                          color: '#111827',
                          margin: '0 0 0.5rem 0',
                          lineHeight: '1.3'
                        }}>
                          {policy.name}
                        </p>
                        {policy.priority && (
                          <div style={{
                            display: 'inline-block',
                            padding: '0.125rem 0.5rem',
                            background: '#FEF3C7',
                            color: priorityColors[policy.priority] || '#10B981',
                            borderRadius: '0.25rem',
                            fontSize: '0.625rem',
                            fontWeight: '600',
                            textTransform: 'uppercase',
                            marginBottom: '0.5rem'
                          }}>
                            {policy.priority} priority
                          </div>
                        )}
                        {policy.mappedFrom && policy.mappedFrom.length > 0 && (
                          <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #E5E7EB' }}>
                            <p style={{ 
                              fontSize: '0.625rem', 
                              color: '#6B7280', 
                              margin: '0 0 0.375rem 0',
                              fontWeight: '500'
                            }}>
                              Based on assessment:
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                              {policy.mappedFrom.slice(0, 3).map((source, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    fontSize: '0.625rem',
                                    padding: '0.125rem 0.375rem',
                                    backgroundColor: '#ECFDF5',
                                    color: '#065F46',
                                    borderRadius: '0.25rem',
                                    fontWeight: '500'
                                  }}
                                >
                                  ✓ {source.questionId}
                                </span>
                              ))}
                              {policy.mappedFrom.length > 3 && (
                                <span style={{
                                  fontSize: '0.625rem',
                                  padding: '0.125rem 0.375rem',
                                  backgroundColor: '#F3F4F6',
                                  color: '#6B7280',
                                  borderRadius: '0.25rem'
                                }}>
                                  +{policy.mappedFrom.length - 3}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      {isSelected && <CheckSquare size={20} color="#3B82F6" style={{ flexShrink: 0 }} />}
                    </div>
                  </label>
                );
              })
            ))}
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default PolicyBuilderPage;