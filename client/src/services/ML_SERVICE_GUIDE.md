# Client-Side ML Service Integration Guide

## Overview
This guide shows how to use the ML service from your React components to get AI-powered policy recommendations.

## Quick Start

### 1. Import the Service

```javascript
import mlService from '../services/mlService';
```

### 2. Basic Usage

```javascript
const MyComponent = () => {
  const [recommendations, setRecommendations] = useState([]);

  const loadRecommendations = async () => {
    // Get org profile and assessment from your state/context/localStorage
    const orgProfile = { industry: 'healthcare', sizeBand: '51-200' };
    const assessment = { dataTypes: ['PII', 'PHI'], mfa: 'Yes' };

    // Format data for ML service
    const data = mlService.formatAssessmentData(orgProfile, assessment);

    // Get recommendations
    const result = await mlService.getRecommendations(data);

    if (result.success) {
      setRecommendations(result.recommendations);
    }
  };

  return (
    // Your component JSX
  );
};
```

## API Reference

### `mlService.getRecommendations(assessmentData)`

Gets ML-powered recommendations from the backend.

**Parameters:**
```javascript
{
  org_id: "org_123",              // Optional
  response_id: "assessment_456",  // Optional
  org_profile: {
    industry: "healthcare",       // Required
    sizeBand: "51-200",          // Required
    name: "Company Name"         // Optional
  },
  assessment: {
    dataTypes: ["PII", "PHI"],                    // Required
    mfa: "Yes",                                    // Required
    encryption: "Partial",                         // Required
    logs: "Yes",                                   // Optional
    vulnerability_scans: "No",                     // Optional
    cloud_stack: true,                             // Optional
    on_prem: false,                                // Optional
    regulations: ["HIPAA", "GDPR"],               // Optional
    data_transfer: true,                           // Optional
    third_party_vendors: true                      // Optional
  }
}
```

**Returns:**
```javascript
{
  success: true,
  recommendations: [
    {
      control_id: "A.5.1.1",
      control: "Information Security Policy",
      score: 0.95,
      priority: "high",
      source: "hybrid"  // "ml-based", "rule-based", or "hybrid"
    }
  ],
  metadata: {
    id: "rec_1728123456789",
    createdAt: "2025-10-06T12:00:00Z",
    org_id: "org_123"
  }
}
```

### `mlService.formatAssessmentData(orgProfile, assessment)`

Helper function to format your data into the correct structure for the ML service.

**Parameters:**
```javascript
// Organization profile
const orgProfile = {
  id: 'org_123',
  industry: 'healthcare',
  sizeBand: '51-200',
  name: 'My Organization'
};

// Assessment answers
const assessment = {
  id: 'assessment_456',
  dataTypes: ['PII', 'PHI'],
  mfa: 'Yes',
  encryption: 'Partial',
  // ... other fields
};
```

**Returns:**
Properly formatted object ready to pass to `getRecommendations()`.

### `mlService.getLatest(orgId, responseId)`

Gets the most recent recommendations for an organization.

**Parameters:**
- `orgId` (string): Organization ID
- `responseId` (string, optional): Specific assessment response ID

**Returns:**
```javascript
{
  success: true,
  data: {
    id: "rec_1728123456789",
    org_id: "org_123",
    recommendations: [...],
    createdAt: "2025-10-06T12:00:00Z"
  }
}
```

### `mlService.list(limit)`

Lists recent recommendations across all organizations.

**Parameters:**
- `limit` (number, default: 20): Maximum number of results

**Returns:**
```javascript
{
  success: true,
  data: [
    {
      id: "rec_1728123456789",
      org_id: "org_123",
      recommendations: [...],
      createdAt: "2025-10-06T12:00:00Z"
    }
  ]
}
```

### `mlService.getPriorityInfo(priority)`

Gets UI styling information for a priority level.

**Parameters:**
- `priority` (string): "high", "medium", or "low"

**Returns:**
```javascript
{
  color: "red",
  bgColor: "bg-red-100",
  textColor: "text-red-800",
  borderColor: "border-red-300",
  label: "High Priority",
  icon: "🔴"
}
```

### `mlService.getSourceInfo(source)`

Gets UI styling information for a recommendation source.

**Parameters:**
- `source` (string): "ml-based", "rule-based", or "hybrid"

**Returns:**
```javascript
{
  label: "Hybrid AI",
  bgColor: "bg-indigo-100",
  textColor: "text-indigo-800",
  icon: "⚡"
}
```

## Usage Examples

### Example 1: Full Recommendation Flow

```javascript
import React, { useState, useEffect } from 'react';
import mlService from '../services/mlService';
import { useOrganization } from '../context/OrganizationContext';

const RecommendationsPage = () => {
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState(null);
  const { currentOrg } = useOrganization();

  const generateRecommendations = async () => {
    setLoading(true);
    setError(null);

    try {
      // Get assessment data from localStorage or state
      const assessment = JSON.parse(localStorage.getItem('assessment') || '{}');
      
      // Format the data
      const data = mlService.formatAssessmentData(
        currentOrg,
        assessment
      );

      // Get ML recommendations
      const result = await mlService.getRecommendations(data);

      if (result.success) {
        setRecommendations(result.recommendations);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateRecommendations();
  }, [currentOrg]);

  if (loading) return <div>Loading recommendations...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Policy Recommendations</h1>
      {recommendations.map(rec => (
        <RecommendationCard key={rec.control_id} recommendation={rec} />
      ))}
    </div>
  );
};
```

### Example 2: Display with Source Badges

```javascript
const RecommendationCard = ({ recommendation }) => {
  const priorityInfo = mlService.getPriorityInfo(recommendation.priority);
  const sourceInfo = mlService.getSourceInfo(recommendation.source);

  return (
    <div className="recommendation-card">
      <h3>{recommendation.control}</h3>
      
      {/* Priority Badge */}
      <span className={`${priorityInfo.bgColor} ${priorityInfo.textColor}`}>
        {priorityInfo.icon} {priorityInfo.label}
      </span>

      {/* Source Badge */}
      {recommendation.source && (
        <span className={`${sourceInfo.bgColor} ${sourceInfo.textColor}`}>
          {sourceInfo.icon} {sourceInfo.label}
        </span>
      )}

      {/* Confidence Score */}
      <div>
        Confidence: {(recommendation.score * 100).toFixed(1)}%
      </div>
    </div>
  );
};
```

### Example 3: Load Latest Recommendations

```javascript
const DashboardWidget = () => {
  const [latest, setLatest] = useState(null);

  useEffect(() => {
    const loadLatest = async () => {
      const orgId = localStorage.getItem('currentOrgId');
      const result = await mlService.getLatest(orgId);
      
      if (result.success && result.data) {
        setLatest(result.data);
      }
    };

    loadLatest();
  }, []);

  if (!latest) return <div>No recommendations yet</div>;

  return (
    <div>
      <h2>Latest Recommendations</h2>
      <p>Generated: {new Date(latest.createdAt).toLocaleString()}</p>
      <p>{latest.recommendations.length} controls recommended</p>
    </div>
  );
};
```

### Example 4: Error Handling

```javascript
const RecommendationGenerator = () => {
  const [result, setResult] = useState(null);

  const generate = async () => {
    const orgProfile = { industry: 'healthcare', sizeBand: '51-200' };
    const assessment = { dataTypes: ['PII'], mfa: 'Yes', encryption: 'Yes' };
    
    const data = mlService.formatAssessmentData(orgProfile, assessment);
    const result = await mlService.getRecommendations(data);

    if (result.success) {
      console.log('✅ Success:', result.recommendations);
      setResult(result);
    } else {
      console.error('❌ Error:', result.error);
      // Show error to user
      alert(`Failed to get recommendations: ${result.error}`);
    }
  };

  return (
    <button onClick={generate}>
      Generate Recommendations
    </button>
  );
};
```

### Example 5: With Context API

```javascript
import { useAuth } from '../context/AuthContext';
import { useOrganization } from '../context/OrganizationContext';

const RecommendationManager = () => {
  const { user } = useAuth();
  const { currentOrg } = useOrganization();

  const generateForCurrentOrg = async () => {
    if (!currentOrg) {
      console.error('No organization selected');
      return;
    }

    const assessment = {
      dataTypes: currentOrg.dataTypes || ['PII'],
      mfa: currentOrg.hasMFA ? 'Yes' : 'No',
      encryption: currentOrg.encryptionLevel || 'No',
      // Map other org properties to assessment fields
    };

    const data = mlService.formatAssessmentData(currentOrg, assessment);
    const result = await mlService.getRecommendations(data);

    return result;
  };

  return (
    <button onClick={generateForCurrentOrg}>
      Analyze {currentOrg?.name}
    </button>
  );
};
```

## Integration with Existing Components

### RecommendationList.jsx

Already integrated! The component now:
1. Tries to load existing recommendations via `mlService.getLatest()`
2. If none found, generates new ones via `mlService.getRecommendations()`
3. Falls back to rule-based if ML service unavailable
4. Displays source badges ("AI Powered", "Rule Based", "Hybrid AI")

### ControlCard.jsx

Already integrated! Shows:
- Priority badges (High/Medium/Low)
- Source badges (ML-based/Rule-based/Hybrid)
- Confidence scores

## Data Flow

```
User completes assessment
         ↓
formatAssessmentData() formats data
         ↓
getRecommendations() sends to backend
         ↓
Backend calls ML service (port 8000)
         ↓
Backend combines ML + rule-based
         ↓
Returns hybrid recommendations
         ↓
Frontend displays with source badges
```

## Assessment Data Mapping

| Frontend Field | Backend/ML Field | Type | Required |
|---------------|------------------|------|----------|
| `orgProfile.industry` | `industry` | string | ✅ |
| `orgProfile.sizeBand` | `size` | string | ✅ |
| `assessment.dataTypes` | `data_types` | array | ✅ |
| `assessment.mfa` | `mfa` | string | ✅ |
| `assessment.encryption` | `encryption` | string | ✅ |
| `assessment.logs` | `logs` | string | ❌ |
| `assessment.vulnerability_scans` | `vulnerability_scans` | string | ❌ |
| `assessment.cloud_stack` | `cloud_stack` | boolean | ❌ |
| `assessment.on_prem` | `on_prem` | boolean | ❌ |
| `assessment.regulations` | `regulations` | array | ❌ |
| `assessment.data_transfer` | `data_transfer` | boolean | ❌ |
| `assessment.third_party_vendors` | `third_party_vendors` | boolean | ❌ |

## Styling Guide

### Priority Colors (Tailwind CSS)

```javascript
// High Priority
className="bg-red-100 text-red-800 border-red-300"

// Medium Priority
className="bg-yellow-100 text-yellow-800 border-yellow-300"

// Low Priority
className="bg-green-100 text-green-800 border-green-300"
```

### Source Colors (Tailwind CSS)

```javascript
// ML-Based
className="bg-purple-100 text-purple-800"

// Rule-Based
className="bg-blue-100 text-blue-800"

// Hybrid AI
className="bg-indigo-100 text-indigo-800"
```

## Troubleshooting

### "ML service unavailable" warning

The component logs a warning and falls back to rule-based recommendations. This is normal if:
- ML engine (port 8000) is not running
- Backend cannot reach ML service
- ML service times out (5 second timeout)

**Solution:** Start the ML engine:
```bash
cd ml-engine
python predict.py
```

### Empty recommendations array

**Possible causes:**
1. Assessment data is incomplete
2. Organization profile missing required fields
3. Backend error (check browser console and network tab)

**Solution:**
```javascript
// Ensure required fields are present
const data = mlService.formatAssessmentData(orgProfile, assessment);
console.log('Sending data:', data);
// Check that industry, sizeBand, dataTypes, mfa, encryption are present
```

### Source badge not showing

The `source` field is only present when recommendations come from the backend ML integration. Rule-based recommendations generated on the frontend won't have this field.

**Solution:** Call `mlService.getRecommendations()` to get backend recommendations with source field.

## Best Practices

### 1. Cache Results
```javascript
// Store recommendations in state/context to avoid re-fetching
const [cachedRecommendations, setCachedRecommendations] = useState(null);

if (cachedRecommendations) {
  return cachedRecommendations;
}
```

### 2. Loading States
```javascript
// Always show loading state during async operations
if (loading) {
  return <LoadingSpinner message="Analyzing your security posture..." />;
}
```

### 3. Error Handling
```javascript
// Handle errors gracefully with fallbacks
try {
  const result = await mlService.getRecommendations(data);
  if (!result.success) {
    // Fallback to rule-based
    const fallback = generateRuleBasedRecommendations();
    setRecommendations(fallback);
  }
} catch (error) {
  // Show user-friendly error message
  setError('Unable to generate recommendations. Please try again.');
}
```

### 4. Data Validation
```javascript
// Validate data before sending
const data = mlService.formatAssessmentData(orgProfile, assessment);

if (!data.org_profile.industry || !data.assessment.dataTypes) {
  console.error('Missing required fields');
  return;
}
```

### 5. Progressive Enhancement
```javascript
// Start with rule-based, upgrade to ML when available
const ruleBasedRecs = generateRuleBasedRecommendations();
setRecommendations(ruleBasedRecs);

mlService.getRecommendations(data).then(result => {
  if (result.success) {
    setRecommendations(result.recommendations); // Upgrade to ML
  }
});
```

## Testing

### Manual Testing

1. **Test with sample data:**
```javascript
const testData = {
  org_profile: { industry: 'healthcare', sizeBand: '51-200' },
  assessment: { dataTypes: ['PII', 'PHI'], mfa: 'Yes', encryption: 'Yes' }
};

mlService.getRecommendations(testData).then(console.log);
```

2. **Test error handling:**
```javascript
// Stop ML engine, should fall back gracefully
mlService.getRecommendations(testData).then(result => {
  console.log('Fallback working:', result.recommendations.length > 0);
});
```

3. **Test source badges:**
```javascript
// Check that recommendations have source field
result.recommendations.forEach(rec => {
  console.log(`${rec.control_id}: ${rec.source}`);
});
```

## See Also

- [ML_INTEGRATION.md](../../docs/ML_INTEGRATION.md) - Backend ML integration guide
- [WORKFLOW.md](../../docs/WORKFLOW.md) - Complete system workflow
- [API.md](../../docs/API.md) - Backend API reference
