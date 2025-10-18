# Workflow Data Cleanup - Visual Flow

## 🔄 Complete Workflow with Cleanup Points

```
┌─────────────────────────────────────────────────────────────────────┐
│                         WORKFLOW STAGES                              │
└─────────────────────────────────────────────────────────────────────┘

    START
      │
      ▼
┌──────────────────┐
│   DASHBOARD      │
│   (Step 1)       │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐     ╔═══════════════════╗
│   ASSESSMENT     │────▶║ "Start Fresh"     ║
│   (Step 2)       │     ║ Button            ║
└────────┬─────────┘     ╚═══════════════════╝
         │                        │
         │                        │ Clears:
         │                        │ • ismsAnswers
         │                        │ • assessmentId  
         │                        │ • recommendedPolicies
         │                        │ • selectedPolicies
         │                        │ • generatedDocuments
         │                        │
         ▼                        ▼
┌──────────────────┐     [Reset Form]
│ RECOMMENDATIONS  │
│   (Step 3)       │◀────╗
└────────┬─────────┘     ║
         │               ║ Back to Assessment
         │               ║ (clears recommendation data)
         │               ║
         ▼               ║
┌──────────────────┐     ║
│ POLICY BUILDER   │─────╝
│   (Step 4)       │
└────────┬─────────┘
         │
         │ [Generate Documents]
         │
         ▼
┌──────────────────┐     ╔═══════════════════════╗
│   DOWNLOADS      │────▶║ "Start New Workflow"  ║
│   (Step 5)       │     ║ Button                ║
└────────┬─────────┘     ╚═══════════════════════╝
         │                        │
         │ Download               │ Clears:
         │ Complete               │ • ALL workflow data
         │                        │ • Returns to Assessment
         ▼                        ▼
    [Task Done]          [Fresh Start]
```

## 📊 Data Lifecycle Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    localStorage Data Flow                            │
└─────────────────────────────────────────────────────────────────────┘

Assessment Page:
    ├─ User answers questions
    │  └─ Stores: ismsAnswers, assessmentId
    │
    └─ Submits assessment
       └─ Generates: recommendedPolicies
          │
          ▼
Recommendations Page:
    ├─ Loads: recommendedPolicies
    │  
    └─ User selects policies
       └─ Stores: selectedPolicies
          │
          ▼
Policy Builder Page:
    ├─ Loads: selectedPolicies
    │  
    └─ Generates documents
       └─ Stores: generatedDocuments
          │
          ▼
Downloads Page:
    ├─ Loads: generatedDocuments
    │  
    ├─ User downloads documents
    │  └─ Tracks: downloadedDocuments (state only)
    │
    └─ "Start New Workflow" clicked
       └─ CLEARS: ALL localStorage data ✨
          └─ Navigate to: /assessment

```

## 🔥 Cleanup Trigger Points

```
┌──────────────────────────────────────────────────────────────────────┐
│                      CLEANUP ACTIONS                                  │
└──────────────────────────────────────────────────────────────────────┘

╔═══════════════════════════════════════════════════════════════════╗
║  ACTION                 │  TRIGGER             │  DATA CLEARED      ║
╠═══════════════════════════════════════════════════════════════════╣
║  Start Fresh            │  Assessment Page     │  ALL workflow data ║
║  (Button Click)         │                      │                    ║
╠═══════════════════════════════════════════════════════════════════╣
║  Start New Workflow     │  Downloads Page      │  ALL workflow data ║
║  (Button Click)         │                      │                    ║
╠═══════════════════════════════════════════════════════════════════╣
║  Back to Assessment     │  Recommendations     │  Recommendations + ║
║  (Navigation)           │  Page                │  Selections +      ║
║                         │                      │  Documents         ║
╠═══════════════════════════════════════════════════════════════════╣
║  Back to                │  Policy Builder      │  Generated         ║
║  Recommendations        │  Page                │  Documents         ║
║  (Navigation)           │                      │                    ║
╚═══════════════════════════════════════════════════════════════════╝
```

## 🎯 User Journey - Fresh Start Flow

```
User completes workflow and downloads documents
                │
                ▼
        Wants to start fresh
                │
                ▼
    ┌───────────────────────┐
    │ Clicks "Start New     │
    │ Workflow" button      │
    └───────────┬───────────┘
                │
                ▼
    ┌───────────────────────┐
    │ Confirmation Dialog   │
    │ "Start new workflow?  │
    │ This will clear all   │
    │ data..."              │
    └───────────┬───────────┘
                │
          ┌─────┴─────┐
          │           │
      [Cancel]    [Confirm]
          │           │
          ▼           ▼
    Stay on    ┌──────────────────┐
    Page       │ clearAllWorkflow │
               │ Data()           │
               └────────┬─────────┘
                        │
                        ▼
               ┌──────────────────┐
               │ Toast:           │
               │ "Starting fresh  │
               │ workflow!"       │
               └────────┬─────────┘
                        │
                        ▼
               ┌──────────────────┐
               │ Navigate to      │
               │ /assessment      │
               └────────┬─────────┘
                        │
                        ▼
               ┌──────────────────┐
               │ Clean slate!     │
               │ Empty form       │
               │ No localStorage  │
               └──────────────────┘
```

## 🧹 Cleanup Cascading Effect

```
┌─────────────────────────────────────────────────────────────────┐
│          WHEN YOU CLEAR FROM A STAGE...                          │
└─────────────────────────────────────────────────────────────────┘

Clear from Assessment:
    ✅ ismsAnswers
    ✅ assessmentId
    ✅ recommendedPolicies
    ✅ selectedPolicies
    ✅ generatedDocuments
    │
    └─▶ Everything downstream is cleared

Clear from Recommendations:
    ⏹ ismsAnswers (preserved)
    ⏹ assessmentId (preserved)
    ✅ recommendedPolicies
    ✅ selectedPolicies
    ✅ generatedDocuments
    │
    └─▶ Only downstream data cleared

Clear from Policy Builder:
    ⏹ ismsAnswers (preserved)
    ⏹ assessmentId (preserved)
    ⏹ recommendedPolicies (preserved)
    ⏹ selectedPolicies (preserved)
    ✅ generatedDocuments
    │
    └─▶ Only generated docs cleared
```

## 🎨 UI Button Locations

```
┌─────────────────────────────────────────────────────────────────┐
│                      ASSESSMENT PAGE                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  [← Back to Dashboard]  [Clear Answers]  [🔄 Start Fresh]      │
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐      │
│  │                                                        │      │
│  │            Assessment Questions...                    │      │
│  │                                                        │      │
│  └──────────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                      DOWNLOADS PAGE                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  [← Back to Policy Builder]      [🔄 Start New Workflow]       │
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐      │
│  │                                                        │      │
│  │            Generated Documents List...                │      │
│  │                                                        │      │
│  └──────────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────┘
```

## 📈 State Management Overview

```
Component State (React):
    • answers (Assessment form)
    • selectedPolicies (Recommendations selection)
    • policiesToGenerate (Policy Builder selection)
    • documents (Downloads list)
    • downloadedDocuments (Downloads tracking)
    │
    │ [User interaction]
    ▼
localStorage:
    • ismsAnswers
    • assessmentId
    • recommendedPolicies
    • selectedPolicies
    • generatedDocuments
    │
    │ [Cleanup triggered]
    ▼
Cleared:
    • localStorage.removeItem() called
    • Component state reset
    • User navigated to fresh page
```

---

**Legend:**
- ✅ = Cleared
- ⏹ = Preserved
- 🔄 = Refresh/Reset action
- ← = Navigation back
- → = Navigation forward

