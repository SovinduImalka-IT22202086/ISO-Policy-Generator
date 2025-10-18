# Workflow System - Developer Quick Start

## 🚀 TL;DR - What Was Built

A strict 5-step sequential workflow with:
- ✅ Visual progress tracking (real-time updates)
- ✅ Navigation guards (prevent skipping steps)
- ✅ Auto-navigation (smooth user flow)
- ✅ Data validation (multi-layer checks)

## 📁 Files You Need to Know

### Core Components (The Magic)
```
client/src/
├── components/common/
│   └── WorkflowProgress.jsx          ← Visual progress indicator
├── hooks/
│   └── useStepGuard.js               ← Navigation protection
└── pages/
    ├── OrganizationPage.jsx          ← Step 1 (entry point)
    ├── AssessmentPage.jsx            ← Step 2 (guarded)
    ├── RecommendationsPage.jsx       ← Step 3 (guarded)
    ├── PolicyBuilderPage.jsx         ← Step 4 (guarded)
    └── DownloadsPage.jsx             ← Step 5 (guarded)
```

### Documentation (Read These)
```
docs/
├── WORKFLOW_COMPLETE_SUMMARY.md      ← Start here!
├── WORKFLOW_ARCHITECTURE_DIAGRAMS.md ← Visual diagrams
├── WORKFLOW_NAVIGATION_GUARDS.md     ← Guard implementation
├── WORKFLOW_GUARDS_USER_GUIDE.md     ← For end users
└── WORKFLOW_IMPLEMENTATION.md        ← Original design
```

## 🔧 How to Use in Your Page

### Step 1: Import the Hook & Component
```javascript
import WorkflowProgress from '../components/common/WorkflowProgress';
import useStepGuard from '../hooks/useStepGuard';
```

### Step 2: Add to Your Component
```javascript
const MyPage = () => {
  // Protect this page (step number 2-5)
  useStepGuard(2); // Change number based on your step

  return (
    <div>
      {/* Show visual progress */}
      <WorkflowProgress currentStep={2} />
      
      {/* Your page content */}
      <YourContent />
    </div>
  );
};
```

### Step 3: That's It!
The guard automatically:
- Checks prerequisites on page load
- Redirects if not met
- Shows toast explaining what's needed

## 🎯 How Each Component Works

### WorkflowProgress Component

**What it does:**
- Shows 5-step visual indicator
- Updates every 1 second
- Reads from localStorage
- Shows green checkmarks for completed steps

**How to use:**
```javascript
<WorkflowProgress currentStep={3} />
```

**What it checks:**
```javascript
Step 1: localStorage.orgProfile.organizationName exists
Step 2: localStorage.assessment has 15+ keys
Step 3: localStorage.selectedPolicies.length > 0
Step 4: currentStepNumber >= 5
Step 5: currentStepNumber === 5
```

### useStepGuard Hook

**What it does:**
- Validates prerequisites
- Redirects to first incomplete step
- Shows warning toast

**How to use:**
```javascript
useStepGuard(stepNumber); // In your component
```

**What it checks:**
```javascript
Step 2: Requires orgProfile
Step 3: Requires orgProfile + assessment
Step 4: Requires orgProfile + assessment + selectedPolicies
Step 5: Requires all above
```

## 💾 localStorage Keys

The system uses these keys:

| Key | Type | Description | Example |
|-----|------|-------------|---------|
| `orgProfile` | Object | Organization data | `{organizationName: "Acme", industry: "Tech", ...}` |
| `assessment` | Object | Assessment answers | `{question1: "answer1", question2: "answer2", ...}` |
| `assessmentResponseId` | String | Backend response ID | `"12345"` |
| `selectedPolicies` | Array | Selected policies | `[{id: "A.5.1", title: "..."}, ...]` |

## 🔄 Auto-Navigation Pattern

Some steps auto-navigate after success:

```javascript
// Step 1: Organization → Auto to Assessment
handleSubmit = () => {
  // ... save logic
  navigate('/assessment', { state: { fromOrganization: true } });
};

// Step 2: Assessment → Auto to Recommendations  
handleSubmit = () => {
  // ... save logic
  navigate('/recommendations', { state: { fromAssessment: true } });
};

// Step 4: Policy Builder → Auto to Downloads
handleGenerate = () => {
  // ... generate logic
  navigate('/downloads');
};

// Step 3: Manual navigation (button click)
// User must click "Next: Build Policies →"
```

## 🚦 Adding a New Step (If Needed)

### 1. Create the Page Component
```javascript
// NewStepPage.jsx
import { useStepGuard } from '../hooks/useStepGuard';
import WorkflowProgress from '../components/common/WorkflowProgress';

const NewStepPage = () => {
  useStepGuard(6); // New step number
  
  return (
    <div>
      <WorkflowProgress currentStep={6} />
      {/* Your content */}
    </div>
  );
};
```

### 2. Update useStepGuard Hook
```javascript
// In useStepGuard.js
if (currentStep === 6) {
  // Check prerequisite from Step 5
  const prerequisite = localStorage.getItem('step5Data');
  if (!prerequisite) {
    toast.error('⚠️ Please complete Step 5 first');
    navigate('/step5');
    return false;
  }
}
```

### 3. Update WorkflowProgress Component
```javascript
// In WorkflowProgress.jsx
const steps = [
  { number: 1, name: 'Organization Profile' },
  { number: 2, name: 'Assessment' },
  { number: 3, name: 'ML Recommendations' },
  { number: 4, name: 'Policy Builder' },
  { number: 5, name: 'Downloads' },
  { number: 6, name: 'Your New Step' }, // Add here
];

// Update completion check
const checkCompletedSteps = () => {
  // ... existing checks
  
  // Step 6
  const newStepData = localStorage.getItem('newStepData');
  completed[6] = !!newStepData;
};
```

### 4. Update Routes
```javascript
// In App.jsx or routes config
<Route path="/new-step" element={<NewStepPage />} />
```

## 🐛 Debugging Tips

### Problem: Guard not working
**Check:**
1. Is the hook imported? `import useStepGuard from '../hooks/useStepGuard';`
2. Is it called at the top of component? `useStepGuard(N);`
3. Is the step number correct?
4. Check console for errors

### Problem: Progress not updating
**Check:**
1. Is WorkflowProgress imported?
2. Is currentStep prop passed correctly?
3. Is data saved to localStorage with correct key?
4. Wait 1 second for update (interval)
5. Check browser console → Application → localStorage

### Problem: Auto-navigation not working
**Check:**
1. Is navigate() from react-router-dom imported?
2. Is it called after successful save?
3. Check the path (e.g., '/assessment' not 'assessment')
4. Look for console errors

### Problem: Infinite redirect loop
**Cause:** Guard logic error or missing data validation

**Fix:**
```javascript
// Make sure guard checks data properly
const profile = localStorage.getItem('orgProfile');
if (!profile) return; // Don't redirect if checking Step 1

try {
  const data = JSON.parse(profile);
  if (!data.organizationName) {
    // Only redirect if we're not already on the target page
    if (window.location.pathname !== '/organization') {
      navigate('/organization');
    }
  }
} catch (e) {
  console.error('Parse error:', e);
}
```

## 📊 Testing Checklist

Quick tests to run:

```bash
# Test 1: Direct URL access
1. Open /downloads in browser
2. Should redirect to /organization
3. Should see toast: "⚠️ Please complete Organization Profile first"

# Test 2: Complete flow
1. Fill organization form → Should go to /assessment
2. Fill assessment → Should go to /recommendations
3. Select policies → Click next → Should go to /policy-builder
4. Generate → Should go to /downloads
5. All green checkmarks should appear

# Test 3: Progress indicator
1. Complete Step 1 → Green checkmark appears (within 1 sec)
2. Complete Step 2 → Green checkmark appears
3. Progress bar should fill: 0% → 20% → 40% → 60% → 80% → 100%

# Test 4: Back navigation
1. Go back to any step
2. Make changes
3. Save
4. Should be able to proceed forward again

# Test 5: Refresh mid-flow
1. Complete Step 1
2. Refresh page
3. Go to Step 2 → Should be allowed
4. Go to Step 3 → Should be blocked (assessment not complete)
```

## 🔍 Common Code Patterns

### Reading localStorage
```javascript
// Safe read with fallback
const data = JSON.parse(localStorage.getItem('key') || '{}');

// Safe read with try-catch
let data = {};
try {
  data = JSON.parse(localStorage.getItem('key'));
} catch (e) {
  console.error('Parse error:', e);
}

// Check existence
const exists = !!localStorage.getItem('key');

// Check property
const profile = JSON.parse(localStorage.getItem('orgProfile') || '{}');
const hasName = !!profile.organizationName;
```

### Saving to localStorage
```javascript
// Save object
localStorage.setItem('key', JSON.stringify(data));

// Update existing
const existing = JSON.parse(localStorage.getItem('key') || '{}');
const updated = { ...existing, newField: 'value' };
localStorage.setItem('key', JSON.stringify(updated));

// Array operations
const arr = JSON.parse(localStorage.getItem('key') || '[]');
arr.push(newItem);
localStorage.setItem('key', JSON.stringify(arr));
```

### Toast Notifications
```javascript
import toast from 'react-hot-toast';

// Success
toast.success('Organization profile saved! 📋 Next: Complete Assessment');

// Warning
toast.error('⚠️ Please complete Organization Profile first');

// Custom duration
toast.success('Saved!', { duration: 2000 });
```

### Navigation
```javascript
import { useNavigate } from 'react-router-dom';

const navigate = useNavigate();

// Simple navigation
navigate('/assessment');

// With state
navigate('/assessment', { state: { fromOrganization: true } });

// Replace (no back button history)
navigate('/assessment', { replace: true });
```

## 📚 API Reference

### WorkflowProgress Props
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `currentStep` | number | Yes | Current step number (1-5) |

### useStepGuard Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `stepNumber` | number | Yes | Step to protect (2-5) |

## 🎓 Key Concepts

### localStorage Persistence
- Data persists across page refreshes
- Data is browser-specific (not synced across devices)
- Size limit: ~5-10MB per domain
- Cleared when user clears browser data

### useEffect Dependencies
```javascript
useEffect(() => {
  // Runs on mount and when currentStep changes
  checkPrerequisites();
}, [currentStep, navigate]);
```

### React Router navigate
- Part of react-router-dom v6
- Replaces useHistory from v5
- Navigate function is stable (doesn't change)

## 🆘 Quick Reference

### Import Statements
```javascript
// Components
import WorkflowProgress from '../components/common/WorkflowProgress';

// Hooks
import useStepGuard from '../hooks/useStepGuard';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Utilities
import toast from 'react-hot-toast';
```

### Step Numbers
```
1 = Organization Profile
2 = Assessment
3 = Recommendations  
4 = Policy Builder
5 = Downloads
```

### Guard Messages
```javascript
"⚠️ Please complete Organization Profile first"
"⚠️ Please complete Assessment first"
"⚠️ Please complete at least 15 assessment questions"
"⚠️ Please select at least one policy from Recommendations"
"⚠️ Please select policies and generate documents first"
```

## 🎯 Best Practices

1. **Always check localStorage data**
   ```javascript
   const data = JSON.parse(localStorage.getItem('key') || '{}');
   if (!data.requiredField) {
     // Handle missing data
   }
   ```

2. **Use try-catch for JSON.parse**
   ```javascript
   try {
     const data = JSON.parse(localStorage.getItem('key'));
   } catch (e) {
     console.error('Invalid JSON:', e);
   }
   ```

3. **Call guards at top of component**
   ```javascript
   const MyPage = () => {
     useStepGuard(2); // First thing after function declaration
     
     // Rest of component
   };
   ```

4. **Show loading states**
   ```javascript
   const [loading, setLoading] = useState(false);
   
   const handleSubmit = async () => {
     setLoading(true);
     try {
       await saveData();
       navigate('/next-step');
     } finally {
       setLoading(false);
     }
   };
   ```

5. **Validate before navigation**
   ```javascript
   const handleNext = () => {
     if (!validateData()) {
       toast.error('Please fill required fields');
       return;
     }
     navigate('/next-step');
   };
   ```

## 🎬 Quick Start Command

```bash
# If you're new to the project:

1. Read: WORKFLOW_COMPLETE_SUMMARY.md
2. Look at: client/src/components/common/WorkflowProgress.jsx
3. Look at: client/src/hooks/useStepGuard.js
4. Look at any page: client/src/pages/AssessmentPage.jsx
5. Start coding!
```

## 📞 Need Help?

**Console Debugging:**
```javascript
// Check localStorage
console.log('orgProfile:', localStorage.getItem('orgProfile'));
console.log('assessment:', localStorage.getItem('assessment'));
console.log('selectedPolicies:', localStorage.getItem('selectedPolicies'));

// Check current location
console.log('Current path:', window.location.pathname);

// Check guard logic
console.log('Guard checking step:', stepNumber);
```

**Common Issues:**
- Guard not redirecting → Check step number
- Progress not updating → Check localStorage keys
- Auto-nav not working → Check navigate() call
- Infinite loop → Check guard logic for current step

---

*Quick Start Version: 1.0*
*Last Updated: January 2025*
*Ready to code? Start with WorkflowProgress.jsx!*
