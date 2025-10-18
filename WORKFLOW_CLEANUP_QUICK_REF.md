# 🎯 Workflow Cleanup - Quick Reference Card

## 🟢 Action Buttons

### Assessment Page
```
┌────────────────────────────────────────────────────┐
│  [← Back]  [Clear Answers]  [🔄 Start Fresh]      │
└────────────────────────────────────────────────────┘
```
- **Clear Answers**: Clears form only (UI)
- **Start Fresh**: Clears form + ALL localStorage ✨

### Downloads Page
```
┌────────────────────────────────────────────────────┐
│  [← Back to Policy Builder]  [🔄 Start New] ─────▶│
└────────────────────────────────────────────────────┘
```
- **Start New Workflow**: Clears ALL data → Go to Assessment ✨

---

## 🗑️ What Gets Cleared

| Action | ismsAnswers | recommendedPolicies | selectedPolicies | generatedDocuments |
|--------|-------------|---------------------|------------------|--------------------|
| Start Fresh (Assessment) | ✅ | ✅ | ✅ | ✅ |
| Start New (Downloads) | ✅ | ✅ | ✅ | ✅ |
| Back from Recommendations | ❌ | ✅ | ✅ | ✅ |
| Back from Policy Builder | ❌ | ❌ | ❌ | ✅ |
| Clear Answers | ❌ | ❌ | ❌ | ❌ |

**Legend:**
- ✅ = Cleared
- ❌ = Preserved

---

## 🔄 Quick Actions

### Want to Start Completely Fresh?
```
1. Click "Start Fresh" (Assessment) OR
2. Click "Start New Workflow" (Downloads)
3. Confirm
4. ✨ Everything cleared!
```

### Want to Go Back a Step?
```
1. Click "Back to [Previous]"
2. Confirm if you have unsaved data
3. ✨ Downstream data cleared automatically
```

### Want to Clear Just the Form?
```
1. Click "Clear Answers" (Assessment)
2. Confirm
3. ✨ Form cleared (localStorage unchanged)
```

---

## 🎨 Visual Indicators

| Element | Color | Icon | Location |
|---------|-------|------|----------|
| Start Fresh | 🟢 Green | 🔄 | Assessment header |
| Start New Workflow | 🟢 Green | 🔄 | Downloads top-right |
| Clear Answers | ⚪ White/Red | ❌ | Assessment header |
| Back buttons | ⚫ Gray | ← | All pages |

---

## 📱 Toast Messages

| Action | Message | Color |
|--------|---------|-------|
| Start Fresh | "Starting fresh assessment!" | 🟢 Success |
| Start New | "Starting fresh workflow!" | 🟢 Success |
| Clear Answers | "All answers cleared" | 🟢 Success |
| Download Complete | "Downloaded [name]!" | 🟢 Success |
| Download All | "All documents downloaded!" | 🟢 Success |

---

## 🛡️ Confirmation Dialogs

### Start Fresh
```
┌─────────────────────────────────────────────┐
│  Start fresh?                                │
│  This will clear all assessment data        │
│  and any previously generated policies.     │
│                                              │
│              [Cancel]  [OK]                  │
└─────────────────────────────────────────────┘
```

### Start New Workflow
```
┌─────────────────────────────────────────────┐
│  Start a new workflow?                       │
│  This will clear all current data           │
│  and return you to the assessment page.     │
│                                              │
│              [Cancel]  [OK]                  │
└─────────────────────────────────────────────┘
```

### Back with Data
```
┌─────────────────────────────────────────────┐
│  Go back to assessment?                      │
│  This will clear your current policy        │
│  selections.                                 │
│                                              │
│              [Cancel]  [OK]                  │
└─────────────────────────────────────────────┘
```

---

## 🔍 Quick Debugging

### Check localStorage in Browser:
```
F12 → Application/Storage → Local Storage → localhost
```

### Look for these keys:
- `ismsAnswers`
- `assessmentId`
- `recommendedPolicies`
- `selectedPolicies`
- `generatedDocuments`

### Console logging:
All cleanup functions log to console:
```
✅ All workflow data cleared from localStorage
✅ Assessment data cleared
✅ Recommendation data cleared
✅ Generated documents cleared
```

---

## 🚨 Common User Questions

**Q: I clicked "Clear Answers" but my old workflow is still there?**  
A: "Clear Answers" only clears the current form. Use "Start Fresh" to clear everything.

**Q: Will I lose my data if I click Back?**  
A: If you have selections, you'll get a confirmation dialog first.

**Q: How do I know if data is cleared?**  
A: Look for the green success toast notification.

**Q: Can I undo after clearing?**  
A: No undo currently. Always confirm before clearing.

**Q: What's the difference between the two green buttons?**  
A: 
- "Start Fresh" = On Assessment page
- "Start New Workflow" = On Downloads page
- Both do the same thing: clear ALL workflow data

---

## 📞 Quick Help

### Something Not Working?
1. Check browser console (F12)
2. Verify localStorage in DevTools
3. Check for error toast messages
4. Try refreshing the page

### Need to Manually Clear?
```javascript
// In browser console:
localStorage.clear();
location.reload();
```

---

**Print this card for quick reference! 📄**

