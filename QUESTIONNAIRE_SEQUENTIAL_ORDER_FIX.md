# Questionnaire Sequential Numbering Fix

## Problem
The questionnaire questions were displayed with question numbers out of order:
- Q1 (Information Security Governance)
- Q14 (Information Security Governance)
- Q15 (Information Security Governance)
- Q2 (Human Resource Security)
- Q3 (Asset Management)
- ...

This happened because questions were **grouped by category** first, then numbered within each category group, causing the numbers to appear non-sequential.

## Root Cause
In `QuestionnaireForm.jsx`, the questions were being:
1. Grouped by category using `reduce()`
2. Rendered in category-first order
3. Numbered using `questions.indexOf(q) + 1` which found the position in the original array

Since the original array had questions in order (Q1-Q15), but the display was grouped by category, the numbers appeared in the wrong order.

## Solution
Changed the rendering logic to:
1. **Display questions in sequential order** (Q1, Q2, Q3... Q15)
2. **Show category headers dynamically** when the category changes
3. **Number questions sequentially** using the loop index instead of category-based calculation

### Changes Made

**File:** `client/src/components/assessment/QuestionnaireForm.jsx`

#### Before (Grouped by Category):
```jsx
{Object.entries(groupedQuestions).map(([category, categoryQuestions], categoryIndex) => {
  let questionNumberOffset = 0;
  // Calculate offset for each category
  for (let i = 0; i < categoryIndex; i++) {
    questionNumberOffset += groupedQuestions[categoryKeys[i]].length;
  }
  
  return (
    <div key={category}>
      <h2>{category}</h2>
      {categoryQuestions.map((q, index) => (
        <div>Q{questionNumberOffset + index + 1} ...</div>
      ))}
    </div>
  );
})}
```

#### After (Sequential Order):
```jsx
{questions.map((q, questionIndex) => {
  const isFirstInCategory = questionIndex === 0 || 
    questions[questionIndex - 1].category !== q.category;
  
  return (
    <div key={q.id}>
      {/* Show category header only when category changes */}
      {isFirstInCategory && <h2>{q.category}</h2>}
      
      <div>Q{questionIndex + 1} ...</div>
    </div>
  );
})}
```

## Key Improvements

1. **Sequential Numbering**: Questions now display as Q1, Q2, Q3... Q15 in correct order
2. **Category Headers Preserved**: Still shows category sections but doesn't group questions
3. **Maintains Original Order**: Questions appear in the order defined in `ismsQuestions.js`
4. **Dynamic Category Detection**: Category header appears only when category changes from previous question

## Testing

### Expected Display Order:
```
Information Security Governance
├── Q1: Do you have a formal Information Security Policy in place?

Human Resource Security  
├── Q2: Are employees trained and aware of acceptable usage of IT resources?

Asset Management
├── Q3: Do you manage and classify information assets?

Risk Management
├── Q4: Is there a process for assessing and treating information security risks?

Incident Management
├── Q5: Do you have a defined process for handling security incidents?

Business Continuity
├── Q6: Are backups performed and monitored regularly?

Operations Management
├── Q7: Do you have a change and release management process?

Access Control
├── Q8: Are passwords managed securely across systems?

System Development & Maintenance
├── Q9: Do you follow secure coding practices in software development?

Supplier Relationships
├── Q10: Are third-party vendors assessed for information security risks?

Cryptography
├── Q11: Do you have a process for managing cryptographic keys?

Physical & Environmental Security
├── Q12: Is there a procedure for handling and disposing of media securely?

Operations Management
├── Q13: Do you monitor system performance and capacity thresholds?

Information Security Governance
├── Q14: Are roles and responsibilities for information security clearly defined?
├── Q15: Do you maintain and review ISMS objectives regularly?
```

### Verification Steps:
1. Navigate to `/assessment` page
2. Verify questions appear as Q1, Q2, Q3... Q15 in ascending order
3. Verify category headers still appear above each section
4. Verify progress counter shows correct answered count
5. Verify form submission still works correctly

## Files Modified
- `client/src/components/assessment/QuestionnaireForm.jsx` (Lines 215-260)

## Related Files (No Changes Needed)
- `client/src/data/ismsQuestions.js` - Questions are already in correct order (q1-q15)
- Question definitions remain unchanged
- Backend assessment submission logic remains unchanged

## Impact
- **Before**: Questions displayed in category-grouped order (Q1, Q14, Q15, Q2, Q3...)
- **After**: Questions display in ascending numerical order (Q1, Q2, Q3... Q15)
- **No Breaking Changes**: Form logic, validation, submission all work the same
- **Better UX**: Users can now follow questions in logical sequential order

## Notes
- The `groupedQuestions` variable is still created but no longer used for rendering
- Can be removed in future cleanup if needed
- Category headers now appear dynamically based on question order
- Some categories may appear multiple times if questions are not grouped contiguously (e.g., "Operations Management" appears for Q7 and Q13)

## Future Enhancement (Optional)
If you want ALL questions of the same category grouped together AND in ascending order, you would need to reorder the questions in `ismsQuestions.js` to group by category first, like:
```javascript
// Group 1: Information Security Governance
q1, q14, q15
// Group 2: Human Resource Security  
q2
// Group 3: Asset Management
q3
// etc.
```

But for now, questions follow their original definition order (Q1-Q15).
