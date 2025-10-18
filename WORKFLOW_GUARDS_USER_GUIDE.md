# Navigation Guards - User Guide

## What Changed?

You can no longer skip steps in the workflow! Each step must be completed before moving to the next one.

## The 5-Step Protected Workflow

```
┌─────────────────────────────────────────────────┐
│ Step 1: Organization Profile                   │
│ ✅ Complete this first                          │
│ 📝 Required: Organization name, industry, size │
└─────────────────────────────────────────────────┘
            ↓ (must complete)
┌─────────────────────────────────────────────────┐
│ Step 2: Assessment                              │
│ 🔒 Locked until Step 1 complete                │
│ 📝 Required: Answer 15+ questions               │
└─────────────────────────────────────────────────┘
            ↓ (must complete)
┌─────────────────────────────────────────────────┐
│ Step 3: ML Recommendations                      │
│ 🔒 Locked until Step 2 complete                │
│ 📝 Required: Select at least 1 policy           │
└─────────────────────────────────────────────────┘
            ↓ (must complete)
┌─────────────────────────────────────────────────┐
│ Step 4: Policy Builder                          │
│ 🔒 Locked until Step 3 complete                │
│ 📝 Required: Generate policies                  │
└─────────────────────────────────────────────────┘
            ↓ (must complete)
┌─────────────────────────────────────────────────┐
│ Step 5: Downloads                               │
│ 🔒 Locked until Step 4 complete                │
│ 📥 Download your generated policies             │
└─────────────────────────────────────────────────┘
```

## What You'll See

### ✅ When Everything is Good
- Green checkmarks on completed steps
- Blue indicator on current step
- Smooth navigation between steps
- Auto-redirect after saving

### ⚠️ When You Try to Skip a Step

**Example 1: Trying to access Assessment without Organization Profile**
```
❌ You try to visit /assessment
⚠️ Toast appears: "Please complete Organization Profile first"
↩️ Redirected to: /organization
```

**Example 2: Trying to access Downloads without completing steps**
```
❌ You try to visit /downloads
⚠️ Toast appears: "Please complete Organization Profile first"
↩️ Redirected to: /organization
```

**Example 3: Trying to build policies without selecting any**
```
❌ You try to visit /policy-builder
⚠️ Toast appears: "Please select at least one policy from Recommendations"
↩️ Redirected to: /recommendations
```

## How to Complete Each Step

### Step 1: Organization Profile ✏️
**What you need to do:**
1. Enter your organization name
2. Select your industry
3. Choose your organization size
4. Click "Save Organization Profile"

**When it's complete:**
- ✅ Green checkmark appears on Step 1
- Auto-redirected to Assessment

### Step 2: Assessment 📋
**What you need to do:**
1. Answer at least 15 out of 20 questions
2. Scroll to bottom
3. Click "Submit Assessment"

**When it's complete:**
- ✅ Green checkmark appears on Step 2
- Auto-redirected to Recommendations

### Step 3: ML Recommendations 🤖
**What you need to do:**
1. Review AI-generated recommendations
2. Select at least 1 policy (click checkboxes)
3. Click "Next: Build Policies →" button

**When it's complete:**
- ✅ Green checkmark appears on Step 3
- Manually navigate to Policy Builder

### Step 4: Policy Builder 📝
**What you need to do:**
1. Review selected policies
2. Customize variables if needed
3. Click "Generate Policies"

**When it's complete:**
- ✅ Green checkmark appears on Step 4
- Auto-redirected to Downloads

### Step 5: Downloads 📥
**What you need to do:**
1. Review generated documents
2. Download individual files or bulk ZIP
3. Workflow complete! 🎉

## Tips & Tricks

### 💡 Tip 1: Follow the Flow
Don't try to jump ahead. The system will guide you step by step automatically.

### 💡 Tip 2: Watch the Progress Bar
The progress bar at the top shows your real completion status:
- Green checkmarks = Actually completed
- Blue circle = Current step
- Gray circles = Not yet accessible

### 💡 Tip 3: Your Data is Saved
Your progress is saved automatically. If you refresh the page or come back later, you'll pick up where you left off.

### 💡 Tip 4: Back Navigation Works
You can always go back to previous steps to make changes. The "Back" buttons are always available.

### 💡 Tip 5: Clear Error Messages
If you try to skip ahead, the error message will tell you exactly what needs to be completed.

## Common Questions

### Q: Can I skip to downloads?
**A:** No. You must complete all 5 steps in order. This ensures all required data is collected.

### Q: What if I want to change my organization profile?
**A:** You can go back anytime! Click the back buttons or navigate to earlier steps. Changes are saved automatically.

### Q: Can I save a draft and come back later?
**A:** Yes! Your progress is saved in your browser. Come back anytime and continue where you left off.

### Q: Why can't I access Policy Builder?
**A:** Make sure you:
1. ✅ Completed Organization Profile
2. ✅ Completed Assessment (15+ questions)
3. ✅ Selected at least 1 policy in Recommendations

### Q: The progress bar says Step 3 is incomplete, but I selected policies
**A:** The progress bar updates in real-time. Make sure your selections are saved. Try refreshing the page.

### Q: Can I test a single step?
**A:** No, this is a sequential workflow. You must complete steps in order for accurate policy generation.

## Troubleshooting

### Problem: "Please complete Organization Profile first"
**Solution:** 
1. Go to Organization Profile
2. Fill in: name, industry, size
3. Click "Save Organization Profile"
4. Wait for success message
5. Try again

### Problem: "Please complete Assessment first"
**Solution:**
1. Go to Assessment page
2. Answer at least 15 questions
3. Scroll to bottom
4. Click "Submit Assessment"
5. Wait for success message
6. Try again

### Problem: "Please select at least one policy"
**Solution:**
1. Go to Recommendations page
2. Check at least one policy checkbox
3. Click "Next: Build Policies →"
4. Try again

### Problem: Progress bar not updating
**Solution:**
- Wait 1 second (auto-updates)
- Refresh the page
- Check that data was saved (look for success toast)

### Problem: Stuck on a step
**Solution:**
1. Check error messages (red toasts)
2. Verify all required fields are filled
3. Look at the progress bar - which step is incomplete?
4. Click "Back" to review previous steps
5. Refresh the page to reload data

## Visual Guide

### Progress Indicator Colors

| Color | Meaning | What to Do |
|-------|---------|------------|
| 🟢 Green Checkmark | Step completed | You can move forward |
| 🔵 Blue Circle | Current step | Complete this step now |
| ⚪ Gray Circle | Future step | Complete previous steps first |

### Navigation Buttons

| Button | When Available | What It Does |
|--------|---------------|--------------|
| "Save Organization Profile" | Always (Step 1) | Saves & moves to Step 2 |
| "Submit Assessment" | After 15+ answers | Saves & moves to Step 3 |
| "Next: Build Policies →" | After selecting policies | Moves to Step 4 |
| "Generate Policies" | Always (Step 4) | Generates & moves to Step 5 |
| "← Back" | Always | Returns to previous step |

## Summary

✅ **Complete steps in order**: 1 → 2 → 3 → 4 → 5
✅ **Follow the green checkmarks**: They show real completion
✅ **Read toast messages**: They guide you to the right place
✅ **Use auto-navigation**: System moves you forward automatically
✅ **Don't skip ahead**: Guards prevent incomplete workflows

**Need help?** Check the error messages - they tell you exactly what to complete next!
