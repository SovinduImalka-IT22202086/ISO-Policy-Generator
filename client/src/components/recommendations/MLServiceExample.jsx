import React, { useState } from 'react';
import mlService from '../services/mlService';

/**
 * Example component showing how to use mlService
 * This demonstrates different ways to call the ML recommendation engine
 */
const MLServiceExample = () => {
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState(null);

  // Example 1: Get recommendations with formatted data
  const getMLRecommendations = async () => {
    setLoading(true);
    setError(null);

    try {
      // Sample organization profile
      const orgProfile = {
        id: 'org_123',
        industry: 'healthcare',
        sizeBand: '51-200',
        name: 'Sample Healthcare Inc.'
      };

      // Sample assessment data
      const assessment = {
        id: 'assessment_456',
        dataTypes: ['PII', 'PHI'],
        mfa: 'Yes',
        encryption: 'Partial',
        logs: 'Yes',
        vulnerability_scans: 'No',
        cloud_stack: true,
        on_prem: false,
        regulations: ['HIPAA', 'GDPR'],
        data_transfer: true,
        third_party_vendors: true
      };

      // Format and send to ML service
      const assessmentData = mlService.formatAssessmentData(orgProfile, assessment);
      const result = await mlService.getRecommendations(assessmentData);

      if (result.success) {
        setRecommendations(result.recommendations);
        console.log('✅ ML Recommendations:', result.recommendations);
        console.log('📋 Metadata:', result.metadata);
      } else {
        setError(result.error);
        console.error('❌ Error:', result.error);
      }
    } catch (err) {
      setError(err.message);
      console.error('❌ Exception:', err);
    } finally {
      setLoading(false);
    }
  };

  // Example 2: Get latest recommendations for an organization
  const getLatestRecommendations = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await mlService.getLatest('org_123');

      if (result.success && result.data) {
        setRecommendations(result.data.recommendations || []);
        console.log('✅ Latest Recommendations:', result.data);
      } else {
        console.log('ℹ️ No existing recommendations found');
        setRecommendations([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Example 3: List all recommendations
  const listAllRecommendations = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await mlService.list(10); // Get last 10

      if (result.success) {
        console.log('✅ All Recommendations:', result.data);
        // result.data is an array of recommendation objects
        if (result.data.length > 0) {
          setRecommendations(result.data[0].recommendations || []);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>ML Service Usage Examples</h2>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <button
          onClick={getMLRecommendations}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: '#4F46E5',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1
          }}
        >
          Get New Recommendations
        </button>

        <button
          onClick={getLatestRecommendations}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: '#059669',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1
          }}
        >
          Get Latest
        </button>

        <button
          onClick={listAllRecommendations}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: '#0369A1',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1
          }}
        >
          List All
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div style={{
          padding: '20px',
          textAlign: 'center',
          backgroundColor: '#F0F9FF',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <div style={{
            display: 'inline-block',
            width: '20px',
            height: '20px',
            border: '3px solid #E5E7EB',
            borderTop: '3px solid #4F46E5',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ marginTop: '10px', color: '#374151' }}>
            Loading recommendations...
          </p>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div style={{
          padding: '16px',
          backgroundColor: '#FEF2F2',
          border: '1px solid #FCA5A5',
          borderRadius: '8px',
          color: '#DC2626',
          marginBottom: '20px'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Recommendations Display */}
      {recommendations.length > 0 && (
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderRadius: '8px',
          padding: '20px'
        }}>
          <h3 style={{ marginTop: 0 }}>
            Recommendations ({recommendations.length})
          </h3>

          {recommendations.map((rec, index) => {
            const priorityInfo = mlService.getPriorityInfo(rec.priority);
            const sourceInfo = mlService.getSourceInfo(rec.source);

            return (
              <div
                key={rec.control_id || index}
                style={{
                  padding: '16px',
                  backgroundColor: '#F9FAFB',
                  borderRadius: '8px',
                  marginBottom: '12px',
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
                    <code style={{
                      fontSize: '12px',
                      backgroundColor: '#374151',
                      color: 'white',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      marginRight: '8px'
                    }}>
                      {rec.control_id}
                    </code>
                    <strong style={{ fontSize: '16px' }}>{rec.control}</strong>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {/* Priority Badge */}
                    <span style={{
                      padding: '4px 8px',
                      backgroundColor: priorityInfo.bgColor,
                      color: priorityInfo.textColor,
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>
                      {priorityInfo.icon} {priorityInfo.label}
                    </span>

                    {/* Source Badge */}
                    {rec.source && (
                      <span style={{
                        padding: '4px 8px',
                        backgroundColor: sourceInfo.bgColor,
                        color: sourceInfo.textColor,
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: '500'
                      }}>
                        {sourceInfo.icon} {sourceInfo.label}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{
                  fontSize: '14px',
                  color: '#6B7280',
                  marginTop: '8px'
                }}>
                  <strong>Confidence:</strong>{' '}
                  <span style={{
                    color: rec.score >= 0.8 ? '#059669' : rec.score >= 0.6 ? '#D97706' : '#DC2626',
                    fontWeight: '600'
                  }}>
                    {(rec.score * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Code Example */}
      <div style={{
        marginTop: '40px',
        padding: '20px',
        backgroundColor: '#1F2937',
        borderRadius: '8px',
        color: '#E5E7EB',
        fontFamily: 'monospace',
        fontSize: '14px',
        overflowX: 'auto'
      }}>
        <pre style={{ margin: 0 }}>
{`import mlService from '../services/mlService';

// Example: Get ML recommendations
const getMLRecommendations = async (assessmentData) => {
  const result = await mlService.getRecommendations(assessmentData);
  
  if (result.success) {
    console.log(result.recommendations);
    // Use result.metadata for id, createdAt, org_id
  } else {
    console.error(result.error);
  }
};

// Example: Format your data first
const orgProfile = { industry: 'healthcare', sizeBand: '51-200' };
const assessment = { dataTypes: ['PII', 'PHI'], mfa: 'Yes' };
const formatted = mlService.formatAssessmentData(orgProfile, assessment);

// Then call the service
await mlService.getRecommendations(formatted);`}
        </pre>
      </div>
    </div>
  );
};

export default MLServiceExample;
