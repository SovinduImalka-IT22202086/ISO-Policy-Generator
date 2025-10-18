# Workflow Navigation Guards Implementation

## Overview
Navigation guards prevent users from skipping workflow steps by validating completion requirements before allowing access to each page.

## Implementation Date
January 2025

## Problem Solved
Users could previously:
- Navigate to any step via URL (e.g., directly typing `/downloads`)
- Skip required steps in the workflow
- Access pages without completing prerequisites
- See incomplete workflow with no enforcement

## Solution: useStepGuard Hook

### Location
`client/src/hooks/useStepGuard.js`

### Purpose
A React hook that automatically checks prerequisites when a page loads and redirects users to the first incomplete step if requirements aren't met.

### How It Works
```javascript
// In each page component
import useStepGuard from '../hooks/useStepGuard';

const MyPage = () => {
  useStepGuard(stepNumber); // Automatically validates on mount
  // ... rest of component
};
```

## Validation Rules by Step

### Step 1: Organization Profile
- **Prerequisites**: None (entry point)
- **Required for completion**: 
  - `organizationName` in localStorage
- **Validation**: N/A (first step)

### Step 2: Assessment
- **Prerequisites**: Step 1 completed
- **Checks**:
  1. `orgProfile` exists in localStorage
  2. Profile contains `organizationName`, `companyName`, or `name`
- **Redirect on failure**: `/organization`
- **Toast message**: "⚠️ Please complete Organization Profile first"

### Step 3: Recommendations
- **Prerequisites**: Steps 1 & 2 completed
- **Checks**:
  1. `orgProfile` exists (Step 1)
  2. `assessment` or `assessmentResponseId` exists in localStorage
  3. Assessment has at least 15 answered questions
- **Redirect on failure**: 
  - `/organization` if Step 1 incomplete
  - `/assessment` if Step 2 incomplete
- **Toast messages**:
  - "⚠️ Please complete Organization Profile first"
  - "⚠️ Please complete Assessment first"
  - "⚠️ Please complete at least 15 assessment questions"

### Step 4: Policy Builder
- **Prerequisites**: Steps 1, 2, & 3 completed
- **Checks**:
  1. `orgProfile` exists (Step 1)
  2. `assessment` or `assessmentResponseId` exists (Step 2)
  3. `selectedPolicies` exists and has at least 1 policy (Step 3)
- **Redirect on failure**: 
  - `/organization` if Step 1 incomplete
  - `/assessment` if Step 2 incomplete
  - `/recommendations` if Step 3 incomplete
- **Toast messages**:
  - "⚠️ Please complete Organization Profile first"
  - "⚠️ Please complete Assessment first"
  - "⚠️ Please select at least one policy from Recommendations"

### Step 5: Downloads
- **Prerequisites**: Steps 1, 2, 3, & 4 completed
- **Checks**:
  1. `orgProfile` exists (Step 1)
  2. `assessment` or `assessmentResponseId` exists (Step 2)
  3. `selectedPolicies` exists (Step 3)
  4. Note: Cannot easily verify document generation without backend call
- **Redirect on failure**: 
  - `/organization` if Step 1 incomplete
  - `/assessment` if Step 2 incomplete
  - `/recommendations` if Step 3 incomplete
- **Toast messages**:
  - "⚠️ Please complete Organization Profile first"
  - "⚠️ Please complete Assessment first"
  - "⚠️ Please select policies and generate documents first"

## localStorage Keys Used

| Key | Description | Used By |
|-----|-------------|---------|
| `orgProfile` | Organization profile data | Steps 2-5 validation |
| `assessment` | Assessment answers object | Steps 3-5 validation |
| `assessmentResponseId` | Backend response ID | Steps 3-5 validation (fallback) |
| `selectedPolicies` | Array of selected policies | Steps 4-5 validation |

## User Experience Flow

### Scenario 1: User tries to skip to Downloads
```
1. User types /downloads in URL
2. useStepGuard(5) runs on page mount
3. Checks Step 1: No orgProfile found
4. Shows toast: "⚠️ Please complete Organization Profile first"
5. Redirects to: /organization
6. User must complete profile before continuing
```

### Scenario 2: User completes Steps 1 & 2, tries to access Downloads
```
1. User navigates to /downloads
2. useStepGuard(5) checks prerequisites
3. Step 1 ✅ (orgProfile exists)
4. Step 2 ✅ (assessment exists)
5. Step 3 ❌ (no selectedPolicies)
6. Shows toast: "⚠️ Please select at least one policy from Recommendations"
7. Redirects to: /recommendations
```

### Scenario 3: User completes all steps in order
```
1. Organization Profile → saves → auto-redirects to Assessment
2. Assessment → submits → auto-redirects to Recommendations
3. Recommendations → selects policies → clicks "Next: Build Policies →"
4. Policy Builder → generates → auto-redirects to Downloads
5. Downloads → accessible because all steps completed ✅
```

## Pages Updated

All workflow pages now include the guard:

```javascript
// AssessmentPage.jsx
import useStepGuard from '../hooks/useStepGuard';
const AssessmentPage = () => {
  useStepGuard(2);
  // ...
};

// RecommendationsPage.jsx
import useStepGuard from '../hooks/useStepGuard';
const RecommendationsPage = () => {
  useStepGuard(3);
  // ...
};

// PolicyBuilderPage.jsx
import useStepGuard from '../hooks/useStepGuard';
const PolicyBuilderPage = () => {
  useStepGuard(4);
  // ...
};

// DownloadsPage.jsx
import useStepGuard from '../hooks/useStepGuard';
const DownloadsPage = () => {
  useStepGuard(5);
  // ...
};
```

## Technical Implementation Details

### Hook Execution Flow
1. **On Component Mount**: useEffect runs immediately
2. **Validation Check**: Examines localStorage for required data
3. **Decision Tree**: 
   - All prerequisites met → Allow access
   - Missing prerequisite → Show toast + redirect to first incomplete step
4. **Redirect**: Uses React Router's `navigate()` function
5. **Toast Notification**: Uses react-hot-toast for user feedback

### Error Handling
The guard includes try-catch blocks for JSON parsing:
```javascript
try {
  const profile = JSON.parse(orgProfile);
  if (!profile.organizationName) {
    // Redirect
  }
} catch (e) {
  // Invalid JSON - treat as incomplete
  toast.error('⚠️ Please complete Organization Profile first');
  navigate('/organization');
}
```

### Dependencies Array
```javascript
useEffect(() => {
  checkPrerequisites();
}, [currentStep, navigate]);
```
- Runs on mount
- Runs if currentStep changes (shouldn't happen in practice)
- Stable navigate function from React Router

## Combined with WorkflowProgress

This guard system works in tandem with WorkflowProgress component:

| Component | Purpose | Behavior |
|-----------|---------|----------|
| **WorkflowProgress** | Shows visual completion status | Updates every 1 second, shows green checkmarks for completed steps |
| **useStepGuard** | Enforces sequential completion | Runs once on mount, blocks access to incomplete steps |

### Together They Provide:
1. **Visual Feedback** (WorkflowProgress): User sees which steps are complete
2. **Enforcement** (useStepGuard): User cannot skip incomplete steps
3. **Guidance** (Toast messages): User knows what to complete next

## Testing Scenarios

### Manual Testing Checklist
- [ ] Access /assessment without completing organization → Redirects to /organization
- [ ] Access /recommendations without assessment → Redirects to /assessment
- [ ] Access /policy-builder without selections → Redirects to /recommendations
- [ ] Access /downloads without generation → Redirects appropriately
- [ ] Complete all steps in order → All pages accessible
- [ ] Refresh page mid-workflow → Guard maintains state
- [ ] Clear localStorage mid-workflow → Redirects to first step

### Expected Results
✅ Users cannot skip steps via URL manipulation
✅ Toast messages guide users to correct step
✅ localStorage data persists across refreshes
✅ Auto-navigation works seamlessly with guards
✅ Back buttons respect completion state

## Benefits

1. **Data Integrity**: Ensures all required data exists before proceeding
2. **User Guidance**: Clear messages about what needs completion
3. **Workflow Enforcement**: Strict sequential progression
4. **Error Prevention**: Catches incomplete states early
5. **Consistent Experience**: Same behavior across all navigation methods
6. **Maintainable**: Single hook controls all validation logic

## Future Enhancements

Potential improvements:
1. **Backend Validation**: Verify completion with server
2. **Route-Level Guards**: Integrate with React Router route config
3. **Partial Completion**: Allow saving draft states
4. **Skip Capability**: Admin bypass for testing
5. **Analytics**: Track where users get stuck
6. **Better UX**: Modal dialogs instead of redirects

## Comparison: Before vs After

### Before (No Guards)
```
User → Types /downloads in URL
System → Loads downloads page
Result → Empty page, no data, confusing experience
```

### After (With Guards)
```
User → Types /downloads in URL
Guard → Checks prerequisites
Guard → Finds missing organization profile
System → Shows toast "⚠️ Please complete Organization Profile first"
System → Redirects to /organization
Result → User guided to correct starting point
```

## Related Documentation
- `WORKFLOW_IMPLEMENTATION.md` - Original workflow design
- `WORKFLOW_SEQUENTIAL_FLOW.md` - Auto-navigation implementation
- `WORKFLOW_PROGRESS_FIX.md` - Completion tracking fix
- `WORKFLOW_PROGRESS_COMPARISON.md` - Before/after visuals

## Summary

The `useStepGuard` hook provides robust navigation protection for the 5-step workflow, ensuring users complete each step before proceeding. Combined with WorkflowProgress visual indicators and automatic navigation, it creates a seamless, guided experience that prevents confusion and maintains data integrity throughout the policy generation process.
