# Workflow Data Cleanup Feature

## Overview

The ISO 27001 Policy Generator now includes automatic data cleanup functionality to ensure fresh workflow starts and prevent old data persistence. This feature addresses the requirement that all workflow-related data should be cleared after task completion.

## ✅ Implementation Details

### 1. Cleanup Utility (`client/src/utils/workflowCleanup.js`)

A centralized utility module that provides cleanup functions for different workflow stages:

#### Functions:

- **`clearAllWorkflowData()`** - Clears all workflow-related localStorage data
  - Assessment answers
  - Recommended policies
  - Selected policies
  - Generated documents

- **`clearAssessmentData()`** - Clears assessment and all downstream data

- **`clearRecommendationData()`** - Clears recommendations and generated documents

- **`clearGeneratedDocuments()`** - Clears only generated documents

- **`hasWorkflowData()`** - Checks if any workflow data exists

- **`getWorkflowStatus()`** - Returns detailed workflow completion status

### 2. Downloads Page (`DownloadsPage.jsx`)

#### New Features:

1. **Download Tracking**
   - Tracks which documents have been downloaded
   - Marks documents as downloaded after successful download
   - Works for individual downloads, bulk downloads, and selected downloads

2. **"Start New Workflow" Button**
   - Green button in the top-right of the Downloads page
   - Clears ALL workflow data (assessment answers, recommendations, selections, documents)
   - Provides confirmation dialog
   - Navigates user back to Assessment page for a fresh start

3. **Auto-cleanup on Downloads**
   - Tracks downloaded documents in component state
   - Provides visual feedback when documents are downloaded

### 3. Assessment Page (`QuestionnaireForm.jsx`)

#### New Features:

1. **"Start Fresh" Button**
   - Green button next to "Clear Answers"
   - Clears ALL assessment data and downstream workflow data
   - Provides confirmation dialog
   - Resets form to initial state
   - Removes persisted localStorage data

### 4. Recommendations Page (`RecommendationsPage.jsx`)

#### Updated Features:

1. **Smart Back Navigation**
   - Back button now has confirmation when policies are selected
   - Clears recommendation data when going back to Assessment
   - Prevents accidental data loss

### 5. Policy Builder Page (`PolicyBuilderPage.jsx`)

#### Updated Features:

1. **Back Navigation Cleanup**
   - Clears generated documents when returning to Recommendations
   - Ensures fresh policy builder experience

## 🎯 User Experience Flow

### Scenario 1: Complete Workflow and Start New

1. User completes assessment ✅
2. Reviews and selects policies ✅
3. Generates documents ✅
4. Downloads documents ✅
5. Clicks **"Start New Workflow"** button
6. ✨ All data cleared automatically
7. Redirected to Assessment page for fresh start

### Scenario 2: Mid-Workflow Reset

1. User is on Assessment page
2. Clicks **"Start Fresh"** button
3. Confirmation dialog appears
4. ✨ All assessment and downstream data cleared
5. Form resets to empty state

### Scenario 3: Navigation Back

1. User is on Recommendations page
2. Clicks **"Back to Assessment"**
3. If policies selected, confirmation dialog appears
4. ✨ Recommendation data cleared
5. Returns to Assessment page

## 📦 Data Stored in localStorage

The following keys are managed by the cleanup utilities:

| Key | Description | Cleared When |
|-----|-------------|--------------|
| `ismsAnswers` | Assessment question answers | Start Fresh, Start New Workflow, Back from Recommendations |
| `assessmentId` | Assessment version ID | Start Fresh, Start New Workflow, Back from Recommendations |
| `recommendedPolicies` | ML-recommended policies | Start Fresh, Start New Workflow, Back from Recommendations |
| `selectedPolicies` | User-selected policies | Start Fresh, Start New Workflow, Back from Recommendations, Back from Policy Builder |
| `generatedDocuments` | Generated document metadata | Start Fresh, Start New Workflow, Back from Recommendations, Back from Policy Builder |

## 🔧 Technical Implementation

### Import Cleanup Utility

```javascript
import { clearAllWorkflowData, clearAssessmentData, clearRecommendationData } from '../utils/workflowCleanup';
```

### Usage Examples

```javascript
// Clear everything and start new workflow
const handleStartNewWorkflow = () => {
  if (window.confirm('Start new workflow?')) {
    clearAllWorkflowData();
    toast.success('Starting fresh workflow!');
    navigate('/assessment');
  }
};

// Clear only assessment data
const handleStartFresh = () => {
  if (window.confirm('Start fresh assessment?')) {
    clearAssessmentData();
    setAnswers({});
    toast.success('Assessment cleared!');
  }
};

// Clear only downstream data
const handleBackToRecommendations = () => {
  clearGeneratedDocuments();
  navigate('/recommendations');
};
```

## 🎨 UI Components Added

### "Start New Workflow" Button (Downloads Page)
```jsx
<button onClick={handleStartNewWorkflow}>
  <RefreshCw size={18} />
  Start New Workflow
</button>
```
- Color: Green (#10B981)
- Position: Top-right header
- Icon: Refresh circular arrows

### "Start Fresh" Button (Assessment Page)
```jsx
<button onClick={handleStartFresh}>
  <RefreshCw size={16} />
  Start Fresh
</button>
```
- Color: Green (#10B981)
- Position: Next to "Clear Answers"
- Icon: Refresh circular arrows

## ✨ Benefits

1. **Data Hygiene** - No stale data persists across workflows
2. **User Control** - Clear options to reset at any stage
3. **Confirmation Dialogs** - Prevents accidental data loss
4. **Visual Feedback** - Toast notifications confirm actions
5. **Consistent UX** - Similar cleanup patterns across all pages
6. **localStorage Management** - Automatic cleanup prevents storage bloat

## 🧪 Testing Checklist

- [ ] Complete full workflow and click "Start New Workflow"
- [ ] Verify all localStorage keys are cleared
- [ ] Verify navigation returns to Assessment page
- [ ] Click "Start Fresh" on Assessment page
- [ ] Verify form resets and localStorage cleared
- [ ] Navigate back from Recommendations with selections
- [ ] Verify confirmation dialog appears
- [ ] Verify data cleared after confirmation
- [ ] Download individual document
- [ ] Verify download tracking works
- [ ] Download all documents
- [ ] Verify all documents marked as downloaded
- [ ] Navigate back from Policy Builder
- [ ] Verify generated documents cleared

## 🚀 Future Enhancements

1. **Session Storage** - Consider using sessionStorage for temporary workflow data
2. **Backend Cleanup** - Add API endpoints to clear server-side cached data
3. **Auto-cleanup Timer** - Automatically clear old workflow data after X days
4. **Partial Saves** - Allow users to save partial progress before clearing
5. **Export Before Clear** - Option to export data before clearing
6. **Undo Feature** - Ability to restore recently cleared data

## 📝 Notes

- All cleanup operations are synchronous and immediate
- Confirmation dialogs prevent accidental data loss
- Toast notifications provide user feedback
- Console logs track cleanup operations for debugging
- No server-side API calls needed for cleanup (localStorage only)

---

**Last Updated:** October 12, 2025  
**Feature Status:** ✅ Implemented & Ready
