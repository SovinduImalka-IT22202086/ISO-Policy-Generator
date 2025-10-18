import { useState } from 'react';
import { CheckCircle2, Circle, AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import assessmentService from '../../services/assessmentService';
import { ismsQuestions } from '../../data/ismsQuestions';
import { policyMappingService } from '../../services/policyMappingService';
import { clearAssessmentData } from '../../utils/workflowCleanup';

const QuestionnaireForm = ({ onComplete }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTab = location.state?.returnTab || 'assessment';

  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});

  // USE ISMS QUESTIONS INSTEAD OF THE PREVIOUS ARRAY
  const questions = ismsQuestions;

  // Don't group by category - display questions in their original order (Q1, Q2, Q3...)
  // Group questions by category for section headers but maintain order
  const groupedQuestions = questions.reduce((acc, q) => {
    if (!acc[q.category]) acc[q.category] = [];
    acc[q.category].push(q);
    return acc;
  }, {});

  const handleAnswer = (questionId, value, isMultiselect = false) => {
    if (isMultiselect) {
      const current = answers[questionId] || [];
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      setAnswers({ ...answers, [questionId]: updated });
    } else {
      setAnswers({ ...answers, [questionId]: value });
    }
    
    // Clear error for this question
    if (errors[questionId]) {
      setErrors({ ...errors, [questionId]: null });
    }
  };

  const handleClearAnswers = () => {
    if (Object.keys(answers).length === 0) return;
    const proceed = window.confirm('Clear all selected answers?');
    if (!proceed) return;
    setAnswers({});
    setErrors({});
    toast.success('All answers cleared');
    // Optionally scroll to top
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
  };

  const handleStartFresh = () => {
    const confirmMsg = 'Start fresh? This will clear all assessment data and any previously generated policies.';
    if (!window.confirm(confirmMsg)) return;
    
    clearAssessmentData();
    setAnswers({});
    setErrors({});
    toast.success('Starting fresh assessment!');
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
  };

  const validateForm = () => {
    const newErrors = {};
    questions.forEach(q => {
      if (q.required && !answers[q.id]) {
        newErrors[q.id] = 'This question is required';
      }
      if (q.required && q.type === 'multiselect' && (!answers[q.id] || answers[q.id].length === 0)) {
        newErrors[q.id] = 'Please select at least one option';
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      (async () => {
        try {
          // First, submit to your existing backend
          const res = await assessmentService.submitAssessment(answers);
          
          if (res && res.success) {
            // THEN, generate policy and procedure recommendations based on answers
            const recommendations = policyMappingService.getRecommendedByType(answers);
            
            // Store both assessment response AND recommendations (separated by type)
            localStorage.setItem('ismsAnswers', JSON.stringify(answers));
            localStorage.setItem('recommendedPolicies', JSON.stringify(recommendations.policies));
            localStorage.setItem('recommendedProcedures', JSON.stringify(recommendations.procedures));
            // Save an assessment id (returned by backend or synthesize)
            const assessmentVersion = res.data?.id || res.data?.assessmentId || `assess_${Date.now()}`;
            localStorage.setItem('assessmentId', assessmentVersion);
            
            const totalCount = recommendations.policies.length + recommendations.procedures.length;
            toast.success(`Assessment completed! 🤖 ${totalCount} items recommended`);
            
            // Navigate to recommendations page
            navigate('/recommendations', { state: { fromAssessment: true } });
          } else {
            toast.error(res?.error?.message || 'Failed to submit assessment');
          }
        } catch (err) {
          console.error('Failed to submit assessment', err);
          toast.error('Failed to submit assessment');
        }
      })();
    } else {
      toast.error('Please answer all required questions');
      const firstError = Object.keys(errors)[0];
      const element = document.getElementById(`question-${firstError}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const getAnswerCount = () => {
    let count = 0;
    for (const q of questions) {
      const val = answers[q.id];
      if (q.type === 'multiselect') {
        if (Array.isArray(val) && val.length > 0) count++;
      } else if (typeof val === 'string') {
        if (val.trim().length > 0) count++;
      } else if (val !== undefined && val !== null) {
        count++;
      }
    }
    return count;
  };

  const getProgress = () => {
    const total = questions.length || 0;
    if (total === 0) return 0;
    const answered = getAnswerCount();
    const pct = Math.round((answered / total) * 100);
    return isNaN(pct) ? 0 : pct;
  };

  // Require ALL questions answered to complete
  const isFormComplete = () => {
    return questions.every(q => {
      const val = answers[q.id];
      if (q.type === 'multiselect') {
        return Array.isArray(val) && val.length > 0;
      }
      if (typeof val === 'string') return val.trim().length > 0;
      return val !== undefined && val !== null;
    });
  };

  return (
    <div style={{ maxWidth: '48rem', margin: '0 auto' }}>
      {/* Progress Header */}
      <div style={{
        position: 'sticky',
        top: 0,
        backgroundColor: 'white',
        padding: '1.5rem',
        borderRadius: '0.75rem',
        marginBottom: '1.5rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button onClick={() => navigate('/dashboard', { state: { activeTab: returnTab } })} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.6rem', backgroundColor: '#F3F4F6', border: '1px solid #E5E7EB', borderRadius: '0.5rem', cursor: 'pointer', color: '#111827', fontSize: '0.875rem' }}>
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>
            <button onClick={handleClearAnswers} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.6rem', backgroundColor: '#FFFFFF', border: '1px solid #FCA5A5', borderRadius: '0.5rem', cursor: 'pointer', color: '#B91C1C', fontSize: '0.875rem' }}>
              Clear Answers
            </button>
            <button onClick={handleStartFresh} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.6rem', backgroundColor: '#10B981', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '500' }}>
              <RefreshCw size={16} />
              Start Fresh
            </button>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151' }}>
              Assessment Progress
            </span>
            <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#3B82F6' }}>
              {getAnswerCount()} / {questions.length} answered
            </span>
          </div>
        </div>

        <div style={{
          width: '100%',
          height: '0.5rem',
          backgroundColor: '#E5E7EB',
          borderRadius: '1rem',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${getProgress()}%`,
            height: '100%',
            backgroundColor: '#3B82F6',
            transition: 'width 0.3s',
            borderRadius: '1rem'
          }} />
        </div>
        <p style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: '0.5rem', margin: '0.5rem 0 0 0' }}>
          {getProgress()}% complete
        </p>
      </div>

      {/* Questions in Sequential Order (Q1, Q2, Q3...) */}
      {questions.map((q, questionIndex) => {
        // Track current category to show category headers
        const isFirstInCategory = questionIndex === 0 || questions[questionIndex - 1].category !== q.category;
        
        return (
          <div key={q.id}>
            {/* Category Header (only show when category changes) */}
            {isFirstInCategory && (
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: '700',
                color: '#111827',
                marginBottom: '1rem',
                marginTop: questionIndex === 0 ? '0' : '2rem',
                paddingBottom: '0.5rem',
                borderBottom: '2px solid #3B82F6'
              }}>
                {q.category}
              </h2>
            )}

            <div
              id={`question-${q.id}`}
              style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '0.75rem',
                marginBottom: '1rem',
                border: `2px solid ${errors[q.id] ? '#EF4444' : answers[q.id] ? '#10B981' : '#E5E7EB'}`,
                transition: 'all 0.2s'
              }}
            >
              {/* Question Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      color: '#6B7280',
                      backgroundColor: '#F3F4F6',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem'
                    }}>
                      Q{questionIndex + 1}
                    </span>
                    {q.required && (
                      <span style={{ color: '#EF4444', fontSize: '0.75rem' }}>Required</span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#111827', margin: 0 }}>
                    {q.question}
                  </h3>
                </div>
                {answers[q.id] && !errors[q.id] && (
                  <CheckCircle2 size={24} color="#10B981" />
                )}
              </div>

              {/* Radio Options */}
              {q.type === 'radio' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {q.options.map(option => {
                    const isSelected = answers[q.id] === option;
                    return (
                      <label
                        key={option}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '1rem',
                          border: `2px solid ${isSelected ? '#3B82F6' : '#D1D5DB'}`,
                          borderRadius: '0.5rem',
                          cursor: 'pointer',
                          backgroundColor: isSelected ? '#EFF6FF' : 'white',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.backgroundColor = '#F9FAFB';
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.backgroundColor = 'white';
                        }}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={isSelected}
                          onChange={() => handleAnswer(q.id, option)}
                          style={{ marginRight: '0.75rem', width: '1.25rem', height: '1.25rem', cursor: 'pointer' }}
                        />
                        <span style={{ fontSize: '0.875rem', fontWeight: isSelected ? '600' : '500', color: '#374151' }}>
                          {option}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Multiselect Options */}
              {q.type === 'multiselect' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {q.options.map(option => {
                    const isSelected = (answers[q.id] || []).includes(option);
                    return (
                      <label
                        key={option}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '1rem',
                          border: `2px solid ${isSelected ? '#3B82F6' : '#D1D5DB'}`,
                          borderRadius: '0.5rem',
                          cursor: 'pointer',
                          backgroundColor: isSelected ? '#EFF6FF' : 'white',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.backgroundColor = '#F9FAFB';
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.backgroundColor = 'white';
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleAnswer(q.id, option, true)}
                          style={{ marginRight: '0.75rem', width: '1.25rem', height: '1.25rem', cursor: 'pointer' }}
                        />
                        <span style={{ fontSize: '0.875rem', fontWeight: isSelected ? '600' : '500', color: '#374151' }}>
                          {option}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Error Message */}
              {errors[q.id] && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginTop: '0.75rem',
                  padding: '0.75rem',
                  backgroundColor: '#FEE2E2',
                  borderRadius: '0.375rem'
                }}>
                  <AlertCircle size={16} color="#EF4444" />
                  <span style={{ fontSize: '0.875rem', color: '#991B1B' }}>
                    {errors[q.id]}
                  </span>
                </div>
              )}

              {/* Mapped Policies Info - Only show when answer is "Yes" */}
              {q.mappedPolicies && q.mappedPolicies.length > 0 && answers[q.id] === 'Yes' && (
                <div style={{
                  marginTop: '1rem',
                  padding: '1rem',
                  backgroundColor: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  borderRadius: '0.5rem'
                }}>
                  <p style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: '600', 
                    color: '#047857', 
                    marginBottom: '0.5rem',
                    margin: '0 0 0.5rem 0' 
                  }}>
                    ✅ These policies/procedures will be included in your documentation:
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {q.mappedPolicies.map(policy => (
                      <span
                        key={policy.id}
                        style={{
                          padding: '0.25rem 0.75rem',
                          backgroundColor: '#D1FAE5',
                          color: '#065F46',
                          borderRadius: '0.25rem',
                          fontSize: '0.75rem',
                          fontWeight: '500'
                        }}
                      >
                        {policy.name} ({policy.type})
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Removed info message for non-Yes answers per request */}
            </div>
          </div>
        );
      })}

      {/* Submit Button */}
      <div style={{
        position: 'sticky',
        bottom: 0,
        backgroundColor: 'white',
        padding: '1.5rem',
        borderRadius: '0.75rem',
        boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
        marginTop: '2rem'
      }}>
        <button
          onClick={handleSubmit}
          disabled={!isFormComplete()}
          style={{
            width: '100%',
            padding: '1rem',
            backgroundColor: isFormComplete() ? '#3B82F6' : '#9CA3AF',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            fontWeight: '600',
            cursor: isFormComplete() ? 'pointer' : 'not-allowed',
            transition: 'background-color 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            opacity: isFormComplete() ? 1 : 0.6
          }}
          onMouseEnter={(e) => {
            if (isFormComplete()) {
              e.target.style.backgroundColor = '#2563EB';
            }
          }}
          onMouseLeave={(e) => {
            if (isFormComplete()) {
              e.target.style.backgroundColor = '#3B82F6';
            }
          }}
        >
          <CheckCircle2 size={20} />
          Complete Assessment
        </button>
        <p style={{
          textAlign: 'center',
          fontSize: '0.75rem',
          color: isFormComplete() ? '#6B7280' : '#EF4444',
          marginTop: '0.75rem',
          margin: '0.75rem 0 0 0',
          fontWeight: isFormComplete() ? 'normal' : '600'
        }}>
          {isFormComplete() 
            ? 'Your answers will be used to generate personalized ISO 27001 policy recommendations'
            : `⚠️ Please answer all ${questions.filter(q => q.required).length} required questions to continue`
          }
        </p>
      </div>
    </div>
  );
};

export default QuestionnaireForm;