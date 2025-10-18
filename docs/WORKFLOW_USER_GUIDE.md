# ISO 27001 Policy Generator - Sequential Workflow Guide

## 🎯 Quick Start - 5-Step Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                  ISO 27001 POLICY GENERATOR                      │
│                    Sequential Workflow                           │
└─────────────────────────────────────────────────────────────────┘

Step 1: Organization Profile
┌──────────────────────────────────────┐
│ 📋 Enter Organization Details        │
│                                       │
│ • Company Name                        │
│ • Industry (Healthcare, Finance...)   │
│ • Size (1-10, 51-200, 500+...)       │
│ • Regulations (GDPR, HIPAA...)        │
│ • Cloud/On-Prem Infrastructure        │
│                                       │
│ [Save Profile] → AUTO-REDIRECT ↓     │
└──────────────────────────────────────┘
                 ↓
                 ↓
Step 2: Security Assessment
┌──────────────────────────────────────┐
│ ✅ Answer 20 Security Questions      │
│                                       │
│ • Organization Profile                │
│ • Security Posture                    │
│ • Risk & Operations                   │
│ • Compliance Status                   │
│                                       │
│ Progress: [████████░░] 80%           │
│                                       │
│ [Submit Assessment] → AUTO-REDIRECT ↓│
└──────────────────────────────────────┘
                 ↓
                 ↓
Step 3: ML Recommendations (AI-Powered)
┌──────────────────────────────────────┐
│ 🤖 AI-Powered Policy Recommendations │
│                                       │
│ ✓ A.5.1  Information Security (95%)  │
│ ✓ A.8.4  Event Logging (92%)         │
│ ✓ A.9.1  Access Control (89%)        │
│ ✓ A.16.1 Incident Response (87%)     │
│ □ A.8.3  Backup & Recovery (83%)     │
│                                       │
│ 5 policies selected | 85% compliance │
│                                       │
│ [Next: Build Policies →] → NAVIGATE ↓│
└──────────────────────────────────────┘
                 ↓
                 ↓
Step 4: Policy Builder
┌──────────────────────────────────────┐
│ ✏️  Customize Policy Templates        │
│                                       │
│ Variables (Auto-filled):              │
│ • {{OrgName}} = Acme Corp             │
│ • {{DPO}} = John Smith                │
│ • {{EffectiveDate}} = 2025-01-01      │
│                                       │
│ [Preview] [Edit] [Generate Policies] │
│                                       │
│ [Generate Policies] → AUTO-REDIRECT ↓│
└──────────────────────────────────────┘
                 ↓
                 ↓
Step 5: Download Documents
┌──────────────────────────────────────┐
│ 📥 Download Generated Policies        │
│                                       │
│ ✓ Information_Security_Policy.pdf     │
│ ✓ Access_Control_Policy.pdf           │
│ ✓ Incident_Response_Policy.pdf        │
│ ✓ Event_Logging_Policy.pdf            │
│ ✓ Backup_Recovery_Policy.pdf          │
│                                       │
│ [Download Individual] [Download ZIP]  │
│                                       │
│ ✅ Workflow Complete!                 │
└──────────────────────────────────────┘
```

---

## 🔄 Visual Workflow Progress

Each page shows this progress indicator:

```
Step 1: Organization
┌───┐     ○     ○     ○     ○
│ 1 │─────○─────○─────○─────○
└───┘
  ▼

Step 2: Assessment
  ✓     ┌───┐   ○     ○     ○
──●─────│ 2 │───○─────○─────○
        └───┘
          ▼

Step 3: Recommendations
  ✓       ✓   ┌───┐   ○     ○
──●───────●───│ 3 │───○─────○
              └───┘
                ▼

Step 4: Policy Builder
  ✓       ✓     ✓   ┌───┐   ○
──●───────●─────●───│ 4 │───○
                    └───┘
                      ▼

Step 5: Download
  ✓       ✓     ✓     ✓   ┌───┐
──●───────●─────●─────●───│ 5 │
                          └───┘
                            ✅
```

Legend:
- `○` = Not started
- `●` = Completed
- `┌─┐` = Current step (highlighted)
- `✓` = Checkmark (completed)
- `─` = Progress line

---

## 🚀 Quick Actions at Each Step

### Step 1: Organization Profile
**Actions**:
- ✏️ Fill organization form
- 💾 Save profile
- ↩️ Back to Dashboard

**Auto-Navigation**: → `/assessment`

---

### Step 2: Assessment
**Actions**:
- ✏️ Answer 20 questions
- 📊 View progress (0-100%)
- ✅ Submit assessment
- ↩️ Back to Organization

**Auto-Navigation**: → `/recommendations`

---

### Step 3: ML Recommendations
**Actions**:
- 👁️ Review AI recommendations
- ✅ Select policies (checkboxes)
- 🔍 Filter by priority/source
- ➡️ Next: Build Policies
- ↩️ Back to Assessment

**Manual Navigation**: → `/policy-builder`

---

### Step 4: Policy Builder
**Actions**:
- ✏️ Edit policy content
- 📝 Update variables
- 👁️ Preview policies
- 🎨 Generate documents
- ↩️ Back to Recommendations

**Auto-Navigation**: → `/downloads`

---

### Step 5: Download
**Actions**:
- 📥 Download individual PDFs
- 📦 Download all as ZIP
- 📋 View version history
- ↩️ Back to Policy Builder

**Final Step**: Workflow complete!

---

## 🎨 User Interface Elements

### Progress Indicator (All Pages)
```
┌─────────────────────────────────────────────────┐
│ POLICY GENERATION WORKFLOW                      │
│                                                  │
│  ●────●────●────○────○                          │
│  1    2    3    4    5                          │
│  ✓    ✓  Current                                │
│                                                  │
│ ℹ️ Step 3 of 5: ML Recommendations              │
└─────────────────────────────────────────────────┘
```

### Navigation Buttons
```
┌────────────────────────────────────────┐
│                                         │
│  [← Back to Assessment]  [Next: Build Policies →]  │
│                                         │
└────────────────────────────────────────┘
```

### Toast Notifications
```
┌────────────────────────────────────────┐
│ ✅ Assessment completed!                │
│ 🤖 Next: Review AI Recommendations     │
└────────────────────────────────────────┘
```

---

## 📊 Data Flow

```
Organization Profile
       ↓
  [Save to DB]
  [Cache localStorage]
       ↓
Assessment Answers
       ↓
  [Submit to API]
  [Cache localStorage]
       ↓
ML Service Analysis
       ↓
  [POST /recommendations/run]
  [Combine ML + Rule-based]
       ↓
Selected Policies
       ↓
  [Save selection]
  [Pass to Policy Builder]
       ↓
Policy Templates + Variables
       ↓
  [POST /documents/render]
  [Generate PDF/Word]
       ↓
Download Links
       ↓
  [User downloads files]
       ↓
    ✅ Complete!
```

---

## 🔐 Validation Rules

### Step 1: Organization Profile
```javascript
Required:
✓ organizationName (not empty)
✓ industry (selected from list)
✓ size (selected from list)

Optional:
○ countries
○ cloudStack
○ regulations
```

### Step 2: Assessment
```javascript
Required:
✓ All 20 questions answered
✓ Multi-select has at least 1 option

Validation:
• Show progress bar (0-100%)
• Scroll to first error on submit
• Highlight unanswered questions
```

### Step 3: Recommendations
```javascript
Required:
✓ At least 1 policy selected

Button State:
• Disabled: selectedPolicies.length === 0
• Enabled: selectedPolicies.length > 0
```

### Step 4: Policy Builder
```javascript
Required:
✓ All variables filled (OrgName, DPO, etc.)

Optional:
○ Custom content edits
○ Template modifications
```

### Step 5: Download
```javascript
No validation required
✓ Final step - download documents
```

---

## ⚡ Performance Optimizations

### Caching Strategy
```javascript
localStorage.setItem('orgProfile', JSON.stringify(profile));
localStorage.setItem('assessment', JSON.stringify(answers));
localStorage.setItem('selectedPolicies', JSON.stringify(selected));
```

### API Calls
```
Step 1: POST /organization
Step 2: POST /organization/responses
Step 3: POST /recommendations/run (ML service)
Step 4: POST /documents/render (per policy)
Step 5: GET /downloads (retrieve documents)
```

### Loading States
- Skeleton loaders on initial page load
- Spinner during API calls
- Disabled buttons during processing
- Toast feedback on success/error

---

## 🎯 Success Metrics

### Time to Complete
- **Target**: < 20 minutes end-to-end
- Step 1: ~3 minutes
- Step 2: ~10 minutes
- Step 3: ~2 minutes
- Step 4: ~3 minutes
- Step 5: ~2 minutes

### User Satisfaction
- Clear visual progress (5-step indicator)
- Auto-navigation reduces clicks
- Smart validation prevents errors
- AI recommendations increase accuracy

### Completion Rate
- Track users at each step
- Identify drop-off points
- Measure step 1→5 conversion

---

## 🐛 Troubleshooting

### Issue: Navigation doesn't work
**Solution**: Check `navigate()` calls have correct paths

### Issue: Progress indicator wrong step
**Solution**: Verify `currentStep` prop (1-5)

### Issue: Auto-redirect not happening
**Solution**: Check `toast.success()` + `navigate()` called after API success

### Issue: Back button goes to Dashboard
**Solution**: Updated to go to previous workflow step

---

## 📱 Mobile Responsive

All pages are mobile-friendly:
- Workflow progress collapses on small screens
- Forms stack vertically
- Buttons resize appropriately
- Touch-friendly tap targets (min 44x44px)

---

## 🎉 Summary

✅ **5-Step Sequential Flow** implemented
✅ **Visual Progress Indicator** on all pages
✅ **Auto-Navigation** after key actions
✅ **Smart Validation** at each step
✅ **Back Navigation** to previous steps
✅ **Toast Notifications** guide users
✅ **Mobile Responsive** design

**Ready for production!** 🚀

---

*Last Updated: October 6, 2025*
*Version: 2.0*
