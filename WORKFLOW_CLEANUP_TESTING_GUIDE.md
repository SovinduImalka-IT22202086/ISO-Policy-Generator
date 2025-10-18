# Workflow Data Cleanup - Testing Guide

## 🧪 Quick Test Checklist

### Test 1: Start Fresh from Assessment Page

**Steps:**
1. Navigate to `/assessment`
2. Answer a few questions
3. Click the **"Start Fresh"** button (green button)
4. Confirm in the dialog
5. ✅ Verify: Form resets to empty
6. ✅ Verify: Toast shows "Starting fresh assessment!"
7. Open browser DevTools → Application → Local Storage
8. ✅ Verify: All workflow keys are removed

**Expected localStorage keys removed:**
- `ismsAnswers`
- `assessmentId`
- `recommendedPolicies`
- `selectedPolicies`
- `generatedDocuments`

---

### Test 2: Complete Full Workflow → Start New

**Steps:**
1. Complete assessment (answer all questions)
2. Review recommendations page
3. Select some policies
4. Generate documents on Policy Builder
5. Navigate to Downloads page
6. Download at least one document
7. Click **"Start New Workflow"** button (green, top-right)
8. Confirm in the dialog
9. ✅ Verify: Toast shows "Starting fresh workflow!"
10. ✅ Verify: Redirected to `/assessment`
11. ✅ Verify: Assessment form is empty
12. Open browser DevTools → Application → Local Storage
13. ✅ Verify: All workflow keys are removed

---

### Test 3: Back Navigation with Data Clearing

**Steps:**
1. Complete assessment
2. Navigate to Recommendations page
3. Select 2-3 policies
4. Click **"Back to Assessment"** button
5. ✅ Verify: Confirmation dialog appears
6. Confirm
7. ✅ Verify: Navigated back to Assessment
8. Check localStorage
9. ✅ Verify: `selectedPolicies` and `generatedDocuments` removed
10. ✅ Verify: `recommendedPolicies` removed

---

### Test 4: Policy Builder Back Navigation

**Steps:**
1. Complete workflow up to Policy Builder
2. Click **"Back to Recommendations"**
3. ✅ Verify: No confirmation (no data loss risk)
4. ✅ Verify: Navigated to Recommendations
5. Check localStorage
6. ✅ Verify: `generatedDocuments` removed
7. ✅ Verify: `recommendedPolicies` and `selectedPolicies` still present

---

### Test 5: Download Tracking

**Steps:**
1. Generate documents
2. Navigate to Downloads page
3. Download Document 1 (individual download)
4. ✅ Verify: Toast shows "Downloaded [name]!"
5. Download Document 2 (different format)
6. ✅ Verify: Toast shows "Downloaded [name]!"
7. Click "Download All"
8. ✅ Verify: Toast shows "All documents downloaded!"
9. ✅ Verify: ZIP file downloaded
10. Component state should track downloaded documents

---

### Test 6: Clear Answers vs Start Fresh

**On Assessment Page:**

**Test 6a: Clear Answers**
1. Answer 5 questions
2. Click **"Clear Answers"** (red button)
3. Confirm
4. ✅ Verify: Form resets
5. ✅ Verify: localStorage MAY still have old data from previous workflows

**Test 6b: Start Fresh**
1. Answer 5 questions
2. Click **"Start Fresh"** (green button)
3. Confirm
4. ✅ Verify: Form resets
5. ✅ Verify: ALL workflow localStorage cleared
6. ✅ Verify: Previous workflow data removed

**Key Difference:**
- "Clear Answers" = Just clears the form (UI only)
- "Start Fresh" = Clears form + ALL localStorage workflow data

---

## 🔍 How to Check localStorage

### Chrome/Edge DevTools:
1. Press `F12` to open DevTools
2. Go to **Application** tab
3. Expand **Local Storage** in left sidebar
4. Click on `http://localhost:5173` (or your dev server URL)
5. Look for these keys:
   - `ismsAnswers`
   - `assessmentId`
   - `recommendedPolicies`
   - `selectedPolicies`
   - `generatedDocuments`

### Firefox DevTools:
1. Press `F12` to open DevTools
2. Go to **Storage** tab
3. Expand **Local Storage**
4. Click on `http://localhost:5173`
5. Check the keys listed above

---

## 🎯 Visual Indicators to Look For

### Success Indicators:
✅ Green toast notification appears  
✅ Page navigates to expected route  
✅ Form/data resets to empty state  
✅ Confirmation dialogs prevent accidents  

### UI Elements:
🟢 **"Start Fresh"** button on Assessment page (green)  
🟢 **"Start New Workflow"** button on Downloads page (green, top-right)  
🔵 **"Clear Answers"** button on Assessment page (white with red text)  
⬅️ **"Back to..."** buttons with confirmation when data exists

---

## ⚠️ Edge Cases to Test

### Edge Case 1: No Data to Clear
1. Open fresh browser/incognito
2. Navigate to Assessment
3. Click "Start Fresh" immediately
4. ✅ Should work without errors
5. ✅ Toast still shows success

### Edge Case 2: Partial Workflow
1. Complete assessment only
2. Don't continue to recommendations
3. Click "Start Fresh"
4. ✅ Should clear assessment data
5. ✅ No errors from missing downstream data

### Edge Case 3: Cancel Confirmation
1. Complete assessment
2. Go to Recommendations, select policies
3. Click "Back to Assessment"
4. Click **Cancel** in confirmation
5. ✅ Should stay on Recommendations page
6. ✅ Data should NOT be cleared
7. ✅ Selected policies still selected

### Edge Case 4: Multiple Downloads
1. Download Document 1 as PDF
2. Download same document as DOCX
3. Download another document
4. Click "Download All"
5. ✅ All downloads should succeed
6. ✅ No duplicate download prompts
7. ✅ Tracking should work for all

---

## 🐛 Common Issues & Solutions

### Issue 1: localStorage not clearing
**Solution:** Check browser console for errors. Ensure workflowCleanup.js is imported correctly.

### Issue 2: Confirmation dialog not appearing
**Solution:** Check that window.confirm() is not blocked by browser. Test in different browser.

### Issue 3: Navigation not working after cleanup
**Solution:** Verify navigate() is called after cleanup functions complete. Check import from react-router-dom.

### Issue 4: Toast notifications not showing
**Solution:** Ensure react-hot-toast Toaster component is rendered in App.jsx.

---

## 📊 Test Results Template

```
Test Date: ___________
Tester: ___________

┌─────────────────────────────────────────────────────────┐
│ TEST                              │ PASS │ FAIL │ NOTES │
├─────────────────────────────────────────────────────────┤
│ Test 1: Start Fresh (Assessment)  │  ☐   │  ☐   │       │
│ Test 2: Start New (Downloads)     │  ☐   │  ☐   │       │
│ Test 3: Back Navigation Clearing  │  ☐   │  ☐   │       │
│ Test 4: Policy Builder Back       │  ☐   │  ☐   │       │
│ Test 5: Download Tracking         │  ☐   │  ☐   │       │
│ Test 6: Clear vs Start Fresh      │  ☐   │  ☐   │       │
│ Edge Case 1: No Data              │  ☐   │  ☐   │       │
│ Edge Case 2: Partial Workflow     │  ☐   │  ☐   │       │
│ Edge Case 3: Cancel Confirmation  │  ☐   │  ☐   │       │
│ Edge Case 4: Multiple Downloads   │  ☐   │  ☐   │       │
└─────────────────────────────────────────────────────────┘

Overall Status: ☐ All Pass  ☐ Some Fail  ☐ Major Issues

Notes:
_____________________________________________________________
_____________________________________________________________
_____________________________________________________________
```

---

## 🚀 Automated Testing (Future)

Consider adding these automated tests:

```javascript
// Example Jest/React Testing Library tests

describe('Workflow Data Cleanup', () => {
  test('clearAllWorkflowData removes all keys', () => {
    // Setup
    localStorage.setItem('ismsAnswers', '{}');
    localStorage.setItem('selectedPolicies', '[]');
    
    // Execute
    clearAllWorkflowData();
    
    // Assert
    expect(localStorage.getItem('ismsAnswers')).toBeNull();
    expect(localStorage.getItem('selectedPolicies')).toBeNull();
  });

  test('Start Fresh button clears data', async () => {
    // Render component
    render(<QuestionnaireForm />);
    
    // Click button
    fireEvent.click(screen.getByText('Start Fresh'));
    
    // Confirm dialog
    window.confirm = jest.fn(() => true);
    
    // Assert
    expect(clearAssessmentData).toHaveBeenCalled();
  });
});
```

---

**Last Updated:** October 12, 2025  
**Version:** 1.0  
**Status:** Ready for Testing ✅
