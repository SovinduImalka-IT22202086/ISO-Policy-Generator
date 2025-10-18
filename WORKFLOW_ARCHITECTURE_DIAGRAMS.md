# Workflow System Architecture Diagram

## System Component Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                     ISO 27001 Policy Generator                      │
│                        Sequential Workflow System                    │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                                   │
          ┌────────────────────────┼────────────────────────┐
          │                        │                        │
          ▼                        ▼                        ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ WorkflowProgress │    │   useStepGuard   │    │  Auto-Navigation │
│    Component     │    │      Hook        │    │      System      │
├──────────────────┤    ├──────────────────┤    ├──────────────────┤
│ Visual Feedback  │    │ Route Protection │    │ User Guidance    │
│ Real-time Updates│    │ Validation Logic │    │ Smooth Flow      │
│ Progress Tracking│    │ Redirect Control │    │ Success Toasts   │
└──────────────────┘    └──────────────────┘    └──────────────────┘
          │                        │                        │
          └────────────────────────┼────────────────────────┘
                                   │
                                   ▼
                          ┌────────────────┐
                          │  localStorage  │
                          ├────────────────┤
                          │  - orgProfile  │
                          │  - assessment  │
                          │  - selected... │
                          └────────────────┘
```

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER INTERACTION                            │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────┐
                    │  User navigates to page │
                    └─────────────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────┐
                    │   Page component loads  │
                    │   useStepGuard(N) runs  │
                    └─────────────────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │                             │
                    ▼                             ▼
        ┌────────────────────┐        ┌────────────────────┐
        │ Check localStorage │        │ Check prerequisites│
        │ for previous steps │        │ for current step   │
        └────────────────────┘        └────────────────────┘
                    │                             │
                    └──────────────┬──────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │   All prerequisites met?    │
                    └──────────────┬──────────────┘
                                   │
                ┌──────────────────┴──────────────────┐
                │                                     │
                ▼ YES                                 ▼ NO
    ┌────────────────────┐              ┌────────────────────┐
    │  Allow page access │              │   Show toast error │
    │  Render content    │              │   Redirect to first│
    │                    │              │   incomplete step  │
    └────────────────────┘              └────────────────────┘
                │                                     │
                ▼                                     │
    ┌────────────────────┐                           │
    │ WorkflowProgress   │                           │
    │ shows current step │                           │
    └────────────────────┘                           │
                │                                     │
                ▼                                     │
    ┌────────────────────┐                           │
    │ User completes step│                           │
    │ Fills form/submits │                           │
    └────────────────────┘                           │
                │                                     │
                ▼                                     │
    ┌────────────────────┐                           │
    │ Save to localStorage│                          │
    │ Show success toast │                           │
    └────────────────────┘                           │
                │                                     │
                ▼                                     │
    ┌────────────────────┐                           │
    │ Auto-navigate to   │                           │
    │ next step (1→2→3→5)│                           │
    └────────────────────┘                           │
                │                                     │
                └──────────────┬──────────────────────┘
                               │
                               ▼
                    ┌────────────────────┐
                    │  Cycle continues   │
                    │  until Step 5 done │
                    └────────────────────┘
```

## Step Guard Logic Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                        useStepGuard(stepNumber)                      │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │     switch(stepNumber)      │
                    └──────────────┬──────────────┘
                                   │
        ┌──────────┬───────────┬───┴───┬───────────┬──────────┐
        │          │           │       │           │          │
        ▼          ▼           ▼       ▼           ▼          ▼
    ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐
    │Step 1 │ │Step 2 │ │Step 3 │ │Step 4 │ │Step 5 │ │Default│
    └───────┘ └───────┘ └───────┘ └───────┘ └───────┘ └───────┘
        │          │           │       │           │          │
        │          │           │       │           │          │
    No check   Check      Check    Check      Check        Return
               Step 1    Steps 1,2 Steps 1,2,3  All Steps
        │          │           │       │           │
        ▼          ▼           ▼       ▼           ▼
    ┌──────┐  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
    │Allow │  │orgProfile│ │orgProfile│ │orgProfile│ │orgProfile│
    │      │  │  exists? │ │assessment│ │assessment│ │assessment│
    │      │  └──────────┘ │selected? │ │selected? │ │selected? │
    │      │               └──────────┘ └──────────┘ │generated?│
    │      │                                          └──────────┘
    └──────┘       │              │           │            │
                   │              │           │            │
            ┌──────┴───┐   ┌──────┴───┐ ┌────┴────┐ ┌────┴────┐
            ▼          ▼   ▼          ▼ ▼         ▼ ▼         ▼
          ┌───┐      ┌───┐┌───┐     ┌───┐       ┌───┐      ┌───┐
          │YES│      │NO ││YES│     │NO │       │YES│      │NO │
          └───┘      └───┘└───┘     └───┘       └───┘      └───┘
            │          │   │          │           │          │
            ▼          │   ▼          │           ▼          │
        ┌──────┐      │┌──────┐      │       ┌──────┐      │
        │Allow │      ││Show  │      │       │Allow │      │
        │Access│      ││Toast │      │       │Access│      │
        └──────┘      │└──────┘      │       └──────┘      │
                      │   │           │                     │
                      │   ▼           │                     │
                      │┌──────────┐   │                     │
                      ││Redirect  │◄──┴─────────────────────┘
                      ││to missing│
                      ││step      │
                      │└──────────┘
                      │
                      └──────────────────────────────────────┘
```

## WorkflowProgress Update Cycle

```
┌─────────────────────────────────────────────────────────────────────┐
│                       WorkflowProgress Component                     │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────┐
                    │   Component mounts      │
                    │   Initial state set     │
                    └─────────────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────┐
                    │   useEffect triggers    │
                    │   Start interval timer  │
                    │   (1000ms / 1 second)   │
                    └─────────────────────────┘
                                   │
                                   ▼
                ┌─────────────────────────────────┐
                │     Every 1 second: Check       │
                │     checkCompletedSteps()       │
                └─────────────────────────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                          │
        ▼                          ▼                          ▼
┌──────────────┐          ┌──────────────┐          ┌──────────────┐
│ Read from    │          │ Parse JSON   │          │ Validate     │
│ localStorage │          │ data         │          │ completion   │
└──────────────┘          └──────────────┘          └──────────────┘
        │                          │                          │
        └──────────────────────────┼──────────────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────┐
                    │ Build completedSteps {} │
                    │ Step 1: orgProfile      │
                    │ Step 2: assessment      │
                    │ Step 3: selectedPolicies│
                    │ Step 4: reached step 5  │
                    │ Step 5: at step 5       │
                    └─────────────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────┐
                    │ setState(completedSteps)│
                    │ Trigger re-render       │
                    └─────────────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────┐
                    │ Calculate progress %    │
                    │ completedCount / 5 * 100│
                    └─────────────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────┐
                    │ Update visual display:  │
                    │ - Progress bar fill     │
                    │ - Step icons (✓/○/◉)   │
                    │ - Status text           │
                    └─────────────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────┐
                    │ Wait 1 second           │
                    │ Repeat cycle            │
                    └─────────────────────────┘
                                   │
                                   └──────────┐
                                              │
                    ┌─────────────────────────┘
                    │
                    ▼
        ┌────────────────────────┐
        │ Component unmounts?    │
        └────────────────────────┘
                    │
            ┌───────┴───────┐
            │               │
            ▼ YES           ▼ NO
    ┌──────────────┐   ┌────────┐
    │ Clear        │   │ Loop   │
    │ interval     │   │ back   │
    │ Stop updates │   └────────┘
    └──────────────┘        │
                            └──────► (Continue cycle)
```

## localStorage State Machine

```
┌─────────────────────────────────────────────────────────────────────┐
│                        localStorage State                            │
└─────────────────────────────────────────────────────────────────────┘

    [Initial State: Empty]
            │
            │ User completes Organization Form
            │
            ▼
    ┌─────────────────┐
    │  orgProfile: {  │
    │    name: "..."  │◄────┐
    │    industry: ...│     │
    │  }              │     │
    └─────────────────┘     │
            │               │
            │ User completes Assessment      User can edit
            │                                previous steps
            ▼                               │
    ┌─────────────────┐                    │
    │  orgProfile: {...}                   │
    │  assessment: {  │◄────┐              │
    │    q1: "..."    │     │              │
    │    q2: "..."    │     │              │
    │  }              │     │              │
    └─────────────────┘     │              │
            │               │              │
            │ User selects policies        │
            │                              │
            ▼                              │
    ┌─────────────────┐                   │
    │  orgProfile: {...}                  │
    │  assessment: {...}                  │
    │  selectedPolicies:[◄────┐           │
    │    {id: "A.5.1"}│     │             │
    │    {id: "A.8.3"}│     │             │
    │  ]              │     │             │
    └─────────────────┘     │             │
            │               │             │
            │ User generates policies     │
            │                             │
            ▼                             │
    ┌─────────────────┐                  │
    │  orgProfile: {...}                 │
    │  assessment: {...}                 │
    │  selectedPolicies: [...]           │
    │  (documents in backend)            │
    └─────────────────┘                  │
            │                             │
            │ User downloads              │
            │                             │
            ▼                             │
    [Workflow Complete]                   │
            │                             │
            │ Optional: Start new         │
            │                             │
            ▼                             │
    ┌─────────────────┐                  │
    │ Clear storage   │                  │
    │ Start over      │──────────────────┘
    └─────────────────┘
```

## Component Interaction Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Browser Window                               │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         React Router                                 │
│  Routes: /organization, /assessment, /recommendations, etc.          │
└─────────────────────────────────────────────────────────────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                          │
        ▼                          ▼                          ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ OrganizationPage│       │ AssessmentPage  │       │RecommendationsP.│
└─────────────────┘       └─────────────────┘       └─────────────────┘
        │                          │                          │
        │                          │                          │
        │ imports & uses           │ imports & uses           │ imports & uses
        │                          │                          │
        ▼                          ▼                          ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│WorkflowProgress │       │WorkflowProgress │       │WorkflowProgress │
│  currentStep=1  │       │  currentStep=2  │       │  currentStep=3  │
└─────────────────┘       └─────────────────┘       └─────────────────┘
        │                          │                          │
        └──────────────────────────┼──────────────────────────┘
                                   │
                        Both access same
                                   │
                                   ▼
                          ┌────────────────┐
                          │  localStorage  │
                          │  Shared State  │
                          └────────────────┘
                                   ▲
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                          │
        ▼                          ▼                          ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│useStepGuard(1)  │       │useStepGuard(2)  │       │useStepGuard(3)  │
│ No validation   │       │ Check Step 1    │       │ Check Steps 1,2 │
└─────────────────┘       └─────────────────┘       └─────────────────┘
        │                          │                          │
        │                          │                          │
        └──────────────────────────┼──────────────────────────┘
                                   │
                        All guards read from
                                   │
                                   ▼
                          ┌────────────────┐
                          │  localStorage  │
                          │  (validation)  │
                          └────────────────┘
```

## Error Handling Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                      Error Detection Points                          │
└─────────────────────────────────────────────────────────────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                          │
        ▼                          ▼                          ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ Form Validation │       │  Guard Check    │       │ Navigation Block│
│ (client-side)   │       │  (route-level)  │       │ (button disable)│
└─────────────────┘       └─────────────────┘       └─────────────────┘
        │                          │                          │
        │ Invalid input            │ Missing prereq           │ No selection
        │                          │                          │
        ▼                          ▼                          ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ Show error      │       │ Show toast      │       │ Disable button  │
│ Don't submit    │       │ Redirect back   │       │ Show tooltip    │
└─────────────────┘       └─────────────────┘       └─────────────────┘
        │                          │                          │
        │                          │                          │
        └──────────────────────────┼──────────────────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────┐
                    │   User sees feedback    │
                    │   Knows what to do next │
                    └─────────────────────────┘
```

## Success Path Timeline

```
Time: 0 min
├─ User lands on /organization
│  └─ No guard (Step 1 is entry point)
│
Time: 2 min
├─ User fills organization form
│  └─ Form validation: OK
│
Time: 2 min 5 sec
├─ User clicks "Save Organization Profile"
│  ├─ Save to localStorage: orgProfile
│  ├─ Show toast: "Organization profile saved! 📋 Next: Complete Assessment"
│  └─ Auto-redirect to: /assessment
│
Time: 2 min 10 sec
├─ /assessment loads
│  ├─ useStepGuard(2) checks: orgProfile exists ✅
│  ├─ WorkflowProgress shows: Step 1 🟢, Step 2 🔵
│  └─ User sees assessment questions
│
Time: 7 min
├─ User answers 20 questions
│  └─ Form validation: 20/20 answered ✅
│
Time: 7 min 5 sec
├─ User clicks "Submit Assessment"
│  ├─ Save to localStorage: assessment
│  ├─ Show toast: "Assessment completed! 🤖 Next: Review AI Recommendations"
│  └─ Auto-redirect to: /recommendations
│
Time: 7 min 10 sec
├─ /recommendations loads
│  ├─ useStepGuard(3) checks: orgProfile ✅, assessment ✅
│  ├─ WorkflowProgress shows: Steps 1,2 🟢, Step 3 🔵
│  ├─ ML recommendations display
│  └─ User sees policy options
│
Time: 9 min
├─ User selects 3 policies
│  ├─ "Next: Build Policies →" button enabled
│  └─ User clicks button
│
Time: 9 min 5 sec
├─ Navigate to: /policy-builder
│  ├─ useStepGuard(4) checks: All prerequisites ✅
│  ├─ WorkflowProgress shows: Steps 1,2,3 🟢, Step 4 🔵
│  └─ Policy templates display
│
Time: 12 min
├─ User customizes variables
│  └─ User clicks "Generate Policies"
│
Time: 12 min 10 sec
├─ Policies generated
│  ├─ Backend creates documents
│  ├─ Show toast: "Policies generated! 📥 Next: Download Your Documents"
│  └─ Auto-redirect to: /downloads
│
Time: 12 min 15 sec
├─ /downloads loads
│  ├─ useStepGuard(5) checks: All prerequisites ✅
│  ├─ WorkflowProgress shows: All steps 🟢
│  ├─ Documents display
│  └─ User downloads files
│
Time: 15 min
└─ Workflow complete! 🎉
```

## Legend

```
Icons:
  🟢 Green Checkmark - Completed step
  🔵 Blue Circle - Current step
  ⚪ Gray Circle - Pending step
  ✅ Checkmark - Validation passed
  ❌ X Mark - Validation failed
  ⚠️ Warning - User needs to take action
  📋 Clipboard - Form/data entry
  🤖 Robot - ML/AI system
  📝 Document - Policy/template
  📥 Download - File download
  🎉 Party - Success/completion

Components:
  WorkflowProgress - Visual progress indicator component
  useStepGuard - Navigation protection hook
  localStorage - Browser storage for state persistence
  
Actions:
  → - Navigate/redirect
  ↓ - Flow continues
  ◄─ - Flow returns/loops back
  ├─ - Timeline branch
  └─ - Timeline end/result
```

---

*Diagram Version: 1.0*
*Last Updated: January 2025*
*Status: Production Architecture*
