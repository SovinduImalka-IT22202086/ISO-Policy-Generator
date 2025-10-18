import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertCircle, Info, Filter, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import recommendationService from '../../services/recommendationService';
import policyMappingService from '../../services/policyMappingService';
import mlService from '../../services/mlService';
import ControlCard from './ControlCard';
import TemplatePreview from './TemplatePreview';

const RecommendationList = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [selectedPolicies, setSelectedPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expandedControl, setExpandedControl] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadRecommendations();
    loadSelectedPolicies();
  }, []);

  const loadRecommendations = async () => {
    setLoading(true);
    
    try {
      // First, try to get the latest recommendations from the backend
      const latestResult = await mlService.getLatest();
      
      if (latestResult.success && latestResult.data?.recommendations?.length > 0) {
        // Use existing recommendations from backend
        setRecommendations(latestResult.data.recommendations);
        console.log('📊 Loaded existing recommendations:', latestResult.data);
      } else {
        // Generate new recommendations using ML service
        const orgProfile = JSON.parse(localStorage.getItem('orgProfile') || '{}');
        const assessment = JSON.parse(localStorage.getItem('assessment') || '{}');
        
        // Format data for ML service
        const assessmentData = mlService.formatAssessmentData(orgProfile, assessment);
        
        // Get ML-powered recommendations
        console.log('🤖 Requesting ML recommendations with data:', assessmentData);
        const mlResult = await mlService.getRecommendations(assessmentData);
        
        if (mlResult.success && mlResult.recommendations.length > 0) {
          setRecommendations(mlResult.recommendations);
          console.log('✅ ML recommendations received:', mlResult.recommendations);
        } else {
          // Fallback to mapping-based recommendations from ISMS questions
          console.warn('⚠️ ML service unavailable, using mapping-based fallback');
          try {
            const mapped = policyMappingService.getRecommendedPolicies(assessment);
            const normalized = (mapped || []).map((p, idx) => ({
              control_id: p.id,
              control: p.name,
              priority: p.priority || 'medium',
              rationale: (p.reasons || []).map(r => `${r.question} → ${r.answer}`).join('; '),
              template_id: p.id,
              score: p.priority === 'high' ? 0.9 : 0.6,
              suggestions: [],
              index: idx
            }));
            if (normalized.length > 0) {
              setRecommendations(normalized);
            } else {
              // Final fallback to existing rule-based generator
              const ruleBasedRecs = recommendationService.generateRuleBasedRecommendations(orgProfile, assessment);
              setRecommendations(ruleBasedRecs);
            }
          } catch (mapErr) {
            console.error('Mapping fallback failed, using rule-based', mapErr);
            const ruleBasedRecs = recommendationService.generateRuleBasedRecommendations(orgProfile, assessment);
            setRecommendations(ruleBasedRecs);
          }
        }
      }
    } catch (error) {
      console.error('❌ Error loading recommendations:', error);
      // Final fallback to rule-based
      const orgProfile = JSON.parse(localStorage.getItem('orgProfile') || '{}');
      const assessment = JSON.parse(localStorage.getItem('assessment') || '{}');
      try {
        const mapped = policyMappingService.getRecommendedPolicies(assessment);
        const normalized = (mapped || []).map((p, idx) => ({
          control_id: p.id,
          control: p.name,
          priority: p.priority || 'medium',
          rationale: (p.reasons || []).map(r => `${r.question} → ${r.answer}`).join('; '),
          template_id: p.id,
          score: p.priority === 'high' ? 0.9 : 0.6,
          suggestions: [],
          index: idx
        }));
        setRecommendations(normalized);
      } catch (mapErr) {
        const ruleBasedRecs = recommendationService.generateRuleBasedRecommendations(orgProfile, assessment);
        setRecommendations(ruleBasedRecs);
      }
    }
    
    setLoading(false);
  };

  const loadSelectedPolicies = () => {
    const saved = recommendationService.getSelectedPolicies();
    setSelectedPolicies(saved);
  };

  const togglePolicySelection = (controlId) => {
    const newSelection = selectedPolicies.includes(controlId)
      ? selectedPolicies.filter(id => id !== controlId)
      : [...selectedPolicies, controlId];
    
    setSelectedPolicies(newSelection);
    recommendationService.saveSelectedPolicies(newSelection);
  };

  const selectAllPolicies = () => {
    const allControlIds = recommendations.map(rec => rec.control_id);
    setSelectedPolicies(allControlIds);
    recommendationService.saveSelectedPolicies(allControlIds);
  };

  const clearSelection = () => {
    setSelectedPolicies([]);
    recommendationService.saveSelectedPolicies([]);
  };

  const filteredRecommendations = recommendations.filter(rec => {
    if (filter === 'all') return true;
    if (filter === 'high') return rec.priority === 'high';
    if (filter === 'medium') return rec.priority === 'medium';
    if (filter === 'low') return rec.priority === 'low';
    return true;
  });

  const getComplianceScore = () => {
    if (recommendations.length === 0) return 0;
    const selectedCount = selectedPolicies.length;
    const totalCount = recommendations.length;
    return Math.round((selectedCount / totalCount) * 100);
  };

  const proceedToPolicyBuilder = () => {
    if (selectedPolicies.length > 0) {
      // Get full policy objects for selected control IDs
      const selectedPolicyObjects = recommendations
        .filter(rec => selectedPolicies.includes(rec.control_id))
        .map(rec => ({
          id: rec.control_id,
          title: rec.control,
          description: rec.rationale || `Policy for ${rec.control}`,
          template: rec.template_id || rec.control_id.toLowerCase().replace(/\./g, '_')
        }));
      
      // navigate and pass selected policies to PolicyBuilderPage
      navigate('/policy-builder', { state: { selectedPolicies: selectedPolicyObjects } });
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '400px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          textAlign: 'center',
          color: '#6B7280'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #E5E7EB',
            borderTop: '4px solid #4F46E5',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px auto'
          }}></div>
          <p>Analyzing your organization profile and assessment...</p>
        </div>
      </div>
    );
  }

  if (previewTemplate) {
    return (
      <TemplatePreview
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onSelect={() => {
          // Add logic to select this template
          setPreviewTemplate(null);
        }}
      />
    );
  }

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '24px'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        padding: '32px',
        marginBottom: '24px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '24px'
        }}>
          <div>
            <h1 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#111827',
              marginBottom: '8px'
            }}>
              Policy Recommendations
            </h1>
            <p style={{
              fontSize: '16px',
              color: '#6B7280',
              lineHeight: '1.5'
            }}>
              Based on your organization profile and security assessment. 
              Select the policies you want to include in your ISO 27001 documentation.
            </p>
          </div>

          <div style={{
            backgroundColor: '#F0F9FF',
            padding: '16px 20px',
            borderRadius: '8px',
            border: '1px solid #BAE6FD'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '8px'
            }}>
              <CheckCircle style={{ color: '#059669', width: '20px', height: '20px' }} />
              <span style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#065F46'
              }}>
                Compliance Score: {getComplianceScore()}%
              </span>
            </div>
            <div style={{
              fontSize: '12px',
              color: '#047857'
            }}>
              {selectedPolicies.length} of {recommendations.length} controls selected
            </div>
          </div>
        </div>

        {/* Filters and Actions */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '16px',
          borderTop: '1px solid #E5E7EB'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              backgroundColor: '#F9FAFB',
              borderRadius: '6px',
              border: '1px solid #E5E7EB'
            }}>
              <Filter style={{ width: '16px', height: '16px', color: '#6B7280' }} />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                  fontSize: '14px',
                  color: '#374151',
                  outline: 'none'
                }}
              >
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>

            <div style={{
              fontSize: '14px',
              color: '#6B7280'
            }}>
              {filteredRecommendations.length} controls
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              onClick={selectAllPolicies}
              style={{
                padding: '8px 16px',
                border: '1px solid #D1D5DB',
                borderRadius: '6px',
                backgroundColor: '#FFFFFF',
                color: '#374151',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Select All
            </button>
            <button
              onClick={clearSelection}
              style={{
                padding: '8px 16px',
                border: '1px solid #D1D5DB',
                borderRadius: '6px',
                backgroundColor: '#FFFFFF',
                color: '#374151',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Clear All
            </button>
          </div>
        </div>
      </div>

      {/* Recommendations Grid */}
      <div style={{
        display: 'grid',
        gap: '16px',
        marginBottom: '32px'
      }}>
        {filteredRecommendations.map((recommendation, index) => (
          <ControlCard
            key={recommendation.control_id}
            recommendation={recommendation}
            index={index}
            isSelected={selectedPolicies.includes(recommendation.control_id)}
            isExpanded={expandedControl === recommendation.control_id}
            onToggleSelection={() => togglePolicySelection(recommendation.control_id)}
            onToggleExpand={() => setExpandedControl(
              expandedControl === recommendation.control_id ? null : recommendation.control_id
            )}
            onPreviewTemplate={setPreviewTemplate}
          />
        ))}
      </div>

      {/* No recommendations message */}
      {filteredRecommendations.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <Info style={{ width: '48px', height: '48px', color: '#9CA3AF', margin: '0 auto 16px auto' }} />
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            No recommendations found
          </h3>
          <p style={{
            color: '#6B7280',
            marginBottom: '20px'
          }}>
            Try adjusting your filters or complete the organization profile.
          </p>
        </div>
      )}

      {/* Action Bar */}
      {recommendations.length > 0 && (
        <div style={{
          position: 'sticky',
          bottom: '24px',
          backgroundColor: '#FFFFFF',
          padding: '20px 24px',
          borderRadius: '12px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          border: '1px solid #E5E7EB'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{
                fontSize: '14px',
                color: '#6B7280',
                marginBottom: '4px'
              }}>
                Ready to customize your policies
              </div>
              <div style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#111827'
              }}>
                {selectedPolicies.length} policies selected • {getComplianceScore()}% compliance
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <button
                onClick={() => navigate('/assessment')}
                style={{
                  padding: '12px 24px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  color: '#374151',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                ← Back to Assessment
              </button>

              <button
                onClick={proceedToPolicyBuilder}
                disabled={selectedPolicies.length === 0}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '8px',
                  backgroundColor: selectedPolicies.length > 0 ? '#4F46E5' : '#9CA3AF',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: selectedPolicies.length > 0 ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                Next: Build Policies →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecommendationList;