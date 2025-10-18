// 4. RecommendationsPage.jsx - Show Recommended Policies
// Location: client/src/pages/RecommendationsPage.jsx
// ============================================
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ArrowLeft, ArrowRight, AlertCircle } from 'lucide-react';
import WorkflowProgress from '../components/common/WorkflowProgress';
import toast from 'react-hot-toast';
import { clearRecommendationData } from '../utils/workflowCleanup';

const RecommendationsPage = () => {
  const navigate = useNavigate();
  const [recommendedPolicies, setRecommendedPolicies] = useState([]);
  const [recommendedProcedures, setRecommendedProcedures] = useState([]);
  const [selectedPolicies, setSelectedPolicies] = useState([]);
  const [selectedProcedures, setSelectedProcedures] = useState([]);

  useEffect(() => {
    const storedPolicies = localStorage.getItem('recommendedPolicies');
    const storedProcedures = localStorage.getItem('recommendedProcedures');
    
    if (storedPolicies || storedProcedures) {
      const policies = storedPolicies ? JSON.parse(storedPolicies) : [];
      const procedures = storedProcedures ? JSON.parse(storedProcedures) : [];
      
      setRecommendedPolicies(policies);
      setRecommendedProcedures(procedures);
      // Start with no items selected - user chooses what they want
      setSelectedPolicies([]);
      setSelectedProcedures([]);
    } else {
      navigate('/assessment');
    }
  }, [navigate]);

  const togglePolicy = (policyId) => {
    setSelectedPolicies(prev =>
      prev.includes(policyId)
        ? prev.filter(id => id !== policyId)
        : [...prev, policyId]
    );
  };

  const toggleProcedure = (procedureId) => {
    setSelectedProcedures(prev =>
      prev.includes(procedureId)
        ? prev.filter(id => id !== procedureId)
        : [...prev, procedureId]
    );
  };

  const handleContinue = () => {
    const totalSelected = selectedPolicies.length + selectedProcedures.length;
    if (totalSelected === 0) {
      toast.error('Please select at least one policy or procedure');
      return;
    }

    const selectedPolicyItems = recommendedPolicies.filter(p => selectedPolicies.includes(p.id));
    const selectedProcedureItems = recommendedProcedures.filter(p => selectedProcedures.includes(p.id));
    const allSelected = [...selectedPolicyItems, ...selectedProcedureItems];
    
    localStorage.setItem('selectedPolicies', JSON.stringify(allSelected));
    navigate('/policy-builder');
  };

  const handleBackToAssessment = () => {
    const totalSelected = selectedPolicies.length + selectedProcedures.length;
    const confirmMsg = 'Go back to assessment? This will clear your current selections.';
    if (totalSelected > 0 && !window.confirm(confirmMsg)) return;
    
    clearRecommendationData();
    navigate('/assessment');
  };

  const handleSelectAllPolicies = () => {
    setSelectedPolicies(recommendedPolicies.map(p => p.id));
    toast.success(`${recommendedPolicies.length} policies selected`);
  };

  const handleSelectAllProcedures = () => {
    setSelectedProcedures(recommendedProcedures.map(p => p.id));
    toast.success(`${recommendedProcedures.length} procedures selected`);
  };

  const handleSelectAll = () => {
    handleSelectAllPolicies();
    handleSelectAllProcedures();
    const total = recommendedPolicies.length + recommendedProcedures.length;
    toast.success(`All ${total} items selected`);
  };

  const handleClearAll = () => {
    setSelectedPolicies([]);
    setSelectedProcedures([]);
    toast.info('All selections cleared');
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return { bg: '#FEE2E2', text: '#991B1B' };
      case 'medium': return { bg: '#FEF3C7', text: '#92400E' };
      default: return { bg: '#E0E7FF', text: '#3730A3' };
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F9FAFB', padding: '2rem' }}>
      <div style={{ maxWidth: '60rem', margin: '0 auto' }}>
        <WorkflowProgress currentStep={3} />
        <button
          onClick={handleBackToAssessment}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#6B7280',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            marginBottom: '2rem',
            fontSize: '0.875rem'
          }}
        >
          <ArrowLeft size={20} />
          Back to Assessment
        </button>

        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '0.75rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '700', color: '#111827', marginBottom: '0.5rem' }}>
            Recommended Policies & Procedures
          </h1>
          <p style={{ color: '#6B7280', marginBottom: '1rem', margin: '0 0 1rem 0' }}>
            Based on your assessment, we recommend the following documents. High priority items are auto-selected.
          </p>
          
          {/* Customization Help */}
          <div style={{
            padding: '1rem',
            backgroundColor: '#EFF6FF',
            border: '1px solid #BFDBFE',
            borderRadius: '0.5rem',
            marginBottom: '2rem'
          }}>
            <p style={{ fontSize: '0.875rem', color: '#1E40AF', margin: 0 }}>
              💡 <strong>Customize your selection:</strong> Click any policy card to select/deselect. Use the buttons below to quickly select or clear all items.
            </p>
          </div>

          {/* Summary Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <div style={{ padding: '1rem', backgroundColor: '#DBEAFE', borderRadius: '0.5rem' }}>
              <p style={{ fontSize: '0.75rem', color: '#1E40AF', margin: '0 0 0.25rem 0' }}>Policies</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1E40AF', margin: 0 }}>
                {recommendedPolicies.length}
              </p>
            </div>
            <div style={{ padding: '1rem', backgroundColor: '#E0E7FF', borderRadius: '0.5rem' }}>
              <p style={{ fontSize: '0.75rem', color: '#4338CA', margin: '0 0 0.25rem 0' }}>Procedures</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#4338CA', margin: 0 }}>
                {recommendedProcedures.length}
              </p>
            </div>
            <div style={{ padding: '1rem', backgroundColor: '#FEF3C7', borderRadius: '0.5rem' }}>
              <p style={{ fontSize: '0.75rem', color: '#92400E', margin: '0 0 0.25rem 0' }}>Total Items</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#92400E', margin: 0 }}>
                {recommendedPolicies.length + recommendedProcedures.length}
              </p>
            </div>
            <div style={{ padding: '1rem', backgroundColor: '#D1FAE5', borderRadius: '0.5rem' }}>
              <p style={{ fontSize: '0.75rem', color: '#065F46', margin: '0 0 0.25rem 0' }}>Selected</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#065F46', margin: 0 }}>
                {selectedPolicies.length + selectedProcedures.length}
              </p>
            </div>
          </div>

          {/* Quick Selection Buttons */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
            padding: '1rem',
            backgroundColor: '#F9FAFB',
            borderRadius: '0.5rem',
            border: '1px solid #E5E7EB'
          }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              {recommendedPolicies.length + recommendedProcedures.length} items from your "Yes" answers
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                onClick={handleSelectAll}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#3B82F6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#2563EB'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#3B82F6'}
              >
                Select All
              </button>
              <button
                onClick={handleClearAll}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: 'white',
                  color: '#374151',
                  border: '1px solid #D1D5DB',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#F3F4F6'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
              >
                Clear All
              </button>
            </div>
          </div>

          {/* Recommended Policies Section */}
          {recommendedPolicies.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '1rem',
                paddingBottom: '0.75rem',
                borderBottom: '2px solid #DBEAFE'
              }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1E40AF', margin: 0 }}>
                  📄 Recommended Policies
                </h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={handleSelectAllPolicies}
                    style={{
                      padding: '0.4rem 0.75rem',
                      backgroundColor: '#DBEAFE',
                      color: '#1E40AF',
                      border: 'none',
                      borderRadius: '0.375rem',
                      fontSize: '0.8rem',
                      fontWeight: '500',
                      cursor: 'pointer'
                    }}
                  >
                    Select All Policies
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {recommendedPolicies.map(policy => {
                  const isSelected = selectedPolicies.includes(policy.id);
                  const priorityColor = getPriorityColor(policy.priority);

                  return (
                    <div
                      key={policy.id}
                      onClick={() => togglePolicy(policy.id)}
                      style={{
                        padding: '1.5rem',
                        border: `2px solid ${isSelected ? '#3B82F6' : '#E5E7EB'}`,
                        borderRadius: '0.75rem',
                        cursor: 'pointer',
                        backgroundColor: isSelected ? '#EFF6FF' : 'white',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {}}
                              style={{ width: '1.25rem', height: '1.25rem', cursor: 'pointer' }}
                            />
                            <FileText size={20} color="#1E40AF" />
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', margin: 0 }}>
                              {policy.name}
                            </h3>
                            <span style={{
                              padding: '0.25rem 0.75rem',
                              backgroundColor: priorityColor.bg,
                              color: priorityColor.text,
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              textTransform: 'uppercase'
                            }}>
                              {policy.priority}
                            </span>
                            <span style={{
                              padding: '0.25rem 0.75rem',
                              backgroundColor: '#DBEAFE',
                              color: '#1E40AF',
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem'
                            }}>
                              {policy.type}
                            </span>
                          </div>

                          <div style={{ marginLeft: '2.25rem', marginTop: '0.75rem' }}>
                            <p style={{ fontSize: '0.75rem', fontWeight: '600', color: '#047857', marginBottom: '0.5rem', margin: '0 0 0.5rem 0' }}>
                              ✅ Mapped from your "Yes" answers:
                            </p>
                            <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                              {(policy.mappedFrom || policy.reasons || []).slice(0, 3).map((item, idx) => (
                                <li key={idx} style={{ fontSize: '0.75rem', color: '#065F46', marginBottom: '0.25rem' }}>
                                  {item.questionText || item.question}
                                </li>
                              ))}
                              {(policy.mappedFrom || policy.reasons || []).length > 3 && (
                                <li style={{ fontSize: '0.75rem', color: '#6B7280', fontStyle: 'italic' }}>
                                  + {(policy.mappedFrom || policy.reasons).length - 3} more
                                </li>
                              )}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recommended Procedures Section */}
          {recommendedProcedures.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '1rem',
                paddingBottom: '0.75rem',
                borderBottom: '2px solid #E0E7FF'
              }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#4338CA', margin: 0 }}>
                  📋 Recommended Procedures
                </h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={handleSelectAllProcedures}
                    style={{
                      padding: '0.4rem 0.75rem',
                      backgroundColor: '#E0E7FF',
                      color: '#4338CA',
                      border: 'none',
                      borderRadius: '0.375rem',
                      fontSize: '0.8rem',
                      fontWeight: '500',
                      cursor: 'pointer'
                    }}
                  >
                    Select All Procedures
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {recommendedProcedures.map(procedure => {
                  const isSelected = selectedProcedures.includes(procedure.id);
                  const priorityColor = getPriorityColor(procedure.priority);

                  return (
                    <div
                      key={procedure.id}
                      onClick={() => toggleProcedure(procedure.id)}
                      style={{
                        padding: '1.5rem',
                        border: `2px solid ${isSelected ? '#6366F1' : '#E5E7EB'}`,
                        borderRadius: '0.75rem',
                        cursor: 'pointer',
                        backgroundColor: isSelected ? '#EEF2FF' : 'white',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {}}
                              style={{ width: '1.25rem', height: '1.25rem', cursor: 'pointer' }}
                            />
                            <FileText size={20} color="#4338CA" />
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', margin: 0 }}>
                              {procedure.name}
                            </h3>
                            <span style={{
                              padding: '0.25rem 0.75rem',
                              backgroundColor: priorityColor.bg,
                              color: priorityColor.text,
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              textTransform: 'uppercase'
                            }}>
                              {procedure.priority}
                            </span>
                            <span style={{
                              padding: '0.25rem 0.75rem',
                              backgroundColor: '#E0E7FF',
                              color: '#4338CA',
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem'
                            }}>
                              {procedure.type}
                            </span>
                          </div>

                          <div style={{ marginLeft: '2.25rem', marginTop: '0.75rem' }}>
                            <p style={{ fontSize: '0.75rem', fontWeight: '600', color: '#047857', marginBottom: '0.5rem', margin: '0 0 0.5rem 0' }}>
                              ✅ Mapped from your "Yes" answers:
                            </p>
                            <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                              {(procedure.mappedFrom || procedure.reasons || []).slice(0, 3).map((item, idx) => (
                                <li key={idx} style={{ fontSize: '0.75rem', color: '#065F46', marginBottom: '0.25rem' }}>
                                  {item.questionText || item.question}
                                </li>
                              ))}
                              {(procedure.mappedFrom || procedure.reasons || []).length > 3 && (
                                <li style={{ fontSize: '0.75rem', color: '#6B7280', fontStyle: 'italic' }}>
                                  + {(procedure.mappedFrom || procedure.reasons).length - 3} more
                                </li>
                              )}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Warning if none selected */}
          {selectedPolicies.length === 0 && selectedProcedures.length === 0 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '1rem',
              backgroundColor: '#FEF3C7',
              border: '1px solid #FDE68A',
              borderRadius: '0.5rem',
              marginBottom: '1.5rem'
            }}>
              <AlertCircle size={20} color="#F59E0B" />
              <p style={{ fontSize: '0.875rem', color: '#92400E', margin: 0 }}>
                Please select at least one policy or procedure to continue
              </p>
            </div>
          )}

          {/* Continue Button */}
          <button
            onClick={handleContinue}
            disabled={selectedPolicies.length === 0 && selectedProcedures.length === 0}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              width: '100%',
              padding: '1rem',
              backgroundColor: (selectedPolicies.length > 0 || selectedProcedures.length > 0) ? '#3B82F6' : '#D1D5DB',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: (selectedPolicies.length > 0 || selectedProcedures.length > 0) ? 'pointer' : 'not-allowed',
              fontWeight: '600',
              fontSize: '1rem'
            }}
            onMouseEnter={(e) => {
              if (selectedPolicies.length > 0 || selectedProcedures.length > 0) e.target.style.backgroundColor = '#2563EB';
            }}
            onMouseLeave={(e) => {
              if (selectedPolicies.length > 0 || selectedProcedures.length > 0) e.target.style.backgroundColor = '#3B82F6';
            }}
          >
            Continue to Policy Builder ({selectedPolicies.length + selectedProcedures.length} selected)
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecommendationsPage;
