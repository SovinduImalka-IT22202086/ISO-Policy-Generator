import React from 'react';
import { ChevronDown, ChevronUp, CheckCircle, AlertCircle, FileText, Eye } from 'lucide-react';
import mlService from '../../services/mlService';

const ControlCard = ({ 
  recommendation, 
  index, 
  isSelected, 
  isExpanded, 
  onToggleSelection, 
  onToggleExpand, 
  onPreviewTemplate 
}) => {
  const {
    control_id,
    control,
    score,
    rationale,
    templates = [],
    priority,
    source
  } = recommendation;

  const getPriorityColor = (priority) => {
    const colors = {
      high: { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA' },
      medium: { bg: '#FFFBEB', text: '#D97706', border: '#FDE68A' },
      low: { bg: '#F0F9FF', text: '#0369A1', border: '#BAE6FD' }
    };
    return colors[priority] || colors.medium;
  };

  const getScoreColor = (score) => {
    if (score >= 0.9) return '#059669';
    if (score >= 0.7) return '#D97706';
    return '#DC2626';
  };

  const priorityColor = getPriorityColor(priority);
  const scoreColor = getScoreColor(score);

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      borderRadius: '12px',
      border: `2px solid ${isSelected ? '#4F46E5' : '#E5E7EB'}`,
      overflow: 'hidden',
      transition: 'all 0.2s ease',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}>
      {/* Header */}
      <div style={{
        padding: '20px 24px',
        cursor: 'pointer',
        backgroundColor: isSelected ? '#EEF2FF' : '#FFFFFF'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '16px'
        }}>
          {/* Selection Checkbox */}
          <div style={{
            marginTop: '4px'
          }}>
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelection}
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '4px',
                border: '2px solid #D1D5DB',
                backgroundColor: isSelected ? '#4F46E5' : '#FFFFFF',
                cursor: 'pointer'
              }}
            />
          </div>

          {/* Main Content */}
          <div style={{
            flex: '1',
            minWidth: 0
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              marginBottom: '8px'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap'
              }}>
                <span style={{
                  fontFamily: 'monospace',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  backgroundColor: '#F3F4F6',
                  padding: '4px 8px',
                  borderRadius: '4px'
                }}>
                  {control_id}
                </span>

                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  color: '#111827',
                  margin: 0
                }}>
                  {control}
                </h3>

                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  backgroundColor: priorityColor.bg,
                  color: priorityColor.text,
                  border: `1px solid ${priorityColor.border}`,
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: '500'
                }}>
                  {priority === 'high' && <AlertCircle style={{ width: '12px', height: '12px' }} />}
                  {priority.charAt(0).toUpperCase() + priority.slice(1)} Priority
                </span>

                {/* ML Source Badge */}
                {source && (() => {
                  const sourceInfo = mlService.getSourceInfo(source);
                  return (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 8px',
                      backgroundColor: sourceInfo.bgColor,
                      color: sourceInfo.textColor,
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '500'
                    }}>
                      <span>{sourceInfo.icon}</span>
                      {sourceInfo.label}
                    </span>
                  );
                })()}
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                {/* Confidence Score */}
                <div style={{
                  textAlign: 'center'
                }}>
                  <div style={{
                    fontSize: '12px',
                    color: '#6B7280',
                    marginBottom: '2px'
                  }}>
                    Confidence
                  </div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: scoreColor
                  }}>
                    {(score * 100).toFixed(0)}%
                  </div>
                </div>

                {/* Expand Button */}
                <button
                  onClick={onToggleExpand}
                  style={{
                    padding: '8px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '6px',
                    backgroundColor: '#FFFFFF',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {isExpanded ? 
                    <ChevronUp style={{ width: '16px', height: '16px', color: '#374151' }} /> :
                    <ChevronDown style={{ width: '16px', height: '16px', color: '#374151' }} />
                  }
                </button>
              </div>
            </div>

            {/* Rationale */}
            <p style={{
              color: '#6B7280',
              fontSize: '14px',
              lineHeight: '1.5',
              margin: 0
            }}>
              {rationale}
            </p>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div style={{
          padding: '20px 24px',
          backgroundColor: '#F9FAFB',
          borderTop: '1px solid #E5E7EB'
        }}>
          {/* Templates Section */}
          <div style={{
            marginBottom: '16px'
          }}>
            <h4 style={{
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <FileText style={{ width: '16px', height: '16px' }} />
              Recommended Templates ({templates.length})
            </h4>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '12px'
            }}>
              {templates.map((template, templateIndex) => (
                <div
                  key={templateIndex}
                  style={{
                    backgroundColor: '#FFFFFF',
                    padding: '16px',
                    borderRadius: '8px',
                    border: '1px solid #E5E7EB'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '8px'
                  }}>
                    <div>
                      <div style={{
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#111827',
                        marginBottom: '4px'
                      }}>
                        {typeof template === 'string' ? template : template.title}
                      </div>
                      {typeof template !== 'string' && template.description && (
                        <div style={{
                          fontSize: '12px',
                          color: '#6B7280'
                        }}>
                          {template.description}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => onPreviewTemplate(
                        typeof template === 'string' ? { id: template, title: template } : template
                      )}
                      style={{
                        padding: '6px 12px',
                        border: '1px solid #D1D5DB',
                        borderRadius: '6px',
                        backgroundColor: '#FFFFFF',
                        color: '#374151',
                        fontSize: '12px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <Eye style={{ width: '12px', height: '12px' }} />
                      Preview
                    </button>
                  </div>

                  {typeof template !== 'string' && template.variables && (
                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '4px',
                      marginTop: '8px'
                    }}>
                      {template.variables.map((variable, varIndex) => (
                        <span
                          key={varIndex}
                          style={{
                            fontSize: '10px',
                            padding: '2px 6px',
                            backgroundColor: '#F3F4F6',
                            color: '#374151',
                            borderRadius: '4px'
                          }}
                        >
                          {variable}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {templates.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '20px',
                color: '#6B7280',
                fontSize: '14px'
              }}>
                No specific templates available for this control
              </div>
            )}
          </div>

          {/* Additional Information */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            paddingTop: '16px',
            borderTop: '1px solid #E5E7EB'
          }}>
            <div>
              <div style={{
                fontSize: '12px',
                color: '#6B7280',
                marginBottom: '4px'
              }}>
                ISO 27001:2022 Clause
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151'
              }}>
                {control_id}
              </div>
            </div>

            <div>
              <div style={{
                fontSize: '12px',
                color: '#6B7280',
                marginBottom: '4px'
              }}>
                Implementation Effort
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '500',
                color: priority === 'high' ? '#DC2626' : priority === 'medium' ? '#D97706' : '#059669'
              }}>
                {priority === 'high' ? 'High' : priority === 'medium' ? 'Medium' : 'Low'}
              </div>
            </div>

            <div>
              <div style={{
                fontSize: '12px',
                color: '#6B7280',
                marginBottom: '4px'
              }}>
                Recommendation Source
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151'
              }}>
                {score > 0.85 ? 'ML + Rules' : 'Rule-based'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlCard;