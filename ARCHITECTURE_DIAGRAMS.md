# Organization Settings - Architecture Diagram

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            USER BROWSER                                     │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │                     React Application (Port 5173)                   │   │
│  │                                                                      │   │
│  │  ┌─────────────────────────────────────────────────────────────┐  │   │
│  │  │              SettingsPage.jsx Component                      │  │   │
│  │  │                                                               │  │   │
│  │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │  │   │
│  │  │  │   Account    │  │   Password   │  │   Activity   │     │  │   │
│  │  │  │   Details    │  │    Change    │  │   History    │     │  │   │
│  │  │  │     Card     │  │     Form     │  │     List     │     │  │   │
│  │  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │  │   │
│  │  │         │                  │                  │              │  │   │
│  │  └─────────┼──────────────────┼──────────────────┼─────────────┘  │   │
│  │            │                  │                  │                  │   │
│  │            └──────────────────┴──────────────────┘                  │   │
│  │                               │                                     │   │
│  │                               ▼                                     │   │
│  │  ┌─────────────────────────────────────────────────────────────┐  │   │
│  │  │           settingsService.js (API Client)                    │  │   │
│  │  │                                                               │  │   │
│  │  │  • getAccountDetails()                                       │  │   │
│  │  │  • getActivityLogs()                                         │  │   │
│  │  │  • changePassword()                                          │  │   │
│  │  │                                                               │  │   │
│  │  │  [Axios with JWT Token Interceptor]                          │  │   │
│  │  └───────────────────────────┬─────────────────────────────────┘  │   │
│  │                              │                                     │   │
│  └──────────────────────────────┼─────────────────────────────────────┘   │
│                                 │                                         │
└─────────────────────────────────┼─────────────────────────────────────────┘
                                  │
                                  │ HTTP Requests (JWT Token)
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     Express.js Server (Port 5000)                           │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │                        /v1/settings Routes                            │ │
│  │                     (settings.js Router)                              │ │
│  │                                                                        │ │
│  │  ┌────────────────────────────────────────────────────────────────┐ │ │
│  │  │  GET /account          [authenticate middleware]               │ │ │
│  │  │  ├─ Fetch user from DB (User model)                            │ │ │
│  │  │  ├─ Fallback to file store (users.json)                        │ │ │
│  │  │  └─ Return: email, name, org, roles, status, dates            │ │ │
│  │  └────────────────────────────────────────────────────────────────┘ │ │
│  │                                                                        │ │
│  │  ┌────────────────────────────────────────────────────────────────┐ │ │
│  │  │  GET /activity         [authenticate middleware]               │ │ │
│  │  │  ├─ Fetch from AuditTrail model                                │ │ │
│  │  │  ├─ Filter by user email / organization                        │ │ │
│  │  │  ├─ Sort by timestamp DESC                                     │ │ │
│  │  │  ├─ Limit to 100 entries                                       │ │ │
│  │  │  ├─ Fallback to file store (activity.json)                     │ │ │
│  │  │  └─ Return: activities array with id, action, timestamp       │ │ │
│  │  └────────────────────────────────────────────────────────────────┘ │ │
│  │                                                                        │ │
│  │  ┌────────────────────────────────────────────────────────────────┐ │ │
│  │  │  POST /password/change [authenticate middleware]               │ │ │
│  │  │  ├─ Validate: all fields present, passwords match, min 6 char │ │ │
│  │  │  ├─ Fetch user from DB or file                                 │ │ │
│  │  │  ├─ Verify: bcrypt.compare(current, user.password)            │ │ │
│  │  │  ├─ If invalid → Log audit (failed) → Return 400 error        │ │ │
│  │  │  ├─ If valid:                                                  │ │ │
│  │  │  │  ├─ Hash: bcrypt.hash(newPassword, 10)                     │ │ │
│  │  │  │  ├─ Update user.password in DB/file                        │ │ │
│  │  │  │  ├─ Log audit (success)                                    │ │ │
│  │  │  │  └─ Return success message                                 │ │ │
│  │  └────────────────────────────────────────────────────────────────┘ │ │
│  └──────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│                                    │                                        │
│                                    ▼                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │                         Database Layer                                │ │
│  │                                                                        │ │
│  │  ┌─────────────────────┐         ┌─────────────────────┐            │ │
│  │  │   MongoDB (Primary) │         │  File Store (Backup)│            │ │
│  │  │                     │         │                     │            │ │
│  │  │  ┌───────────────┐ │         │  ┌───────────────┐ │            │ │
│  │  │  │ User Model    │ │         │  │  users.json   │ │            │ │
│  │  │  │               │ │         │  │               │ │            │ │
│  │  │  │ • email       │ │         │  │  [{          │ │            │ │
│  │  │  │ • name        │ │         │  │    email,    │ │            │ │
│  │  │  │ • password    │ │    ◄───►│  │    name,     │ │            │ │
│  │  │  │ • orgName     │ │         │  │    password, │ │            │ │
│  │  │  │ • roles       │ │         │  │    roles,    │ │            │ │
│  │  │  │ • status      │ │         │  │    ...       │ │            │ │
│  │  │  │ • createdAt   │ │         │  │  }]          │ │            │ │
│  │  │  └───────────────┘ │         │  └───────────────┘ │            │ │
│  │  │                     │         │                     │            │ │
│  │  │  ┌───────────────┐ │         │  ┌───────────────┐ │            │ │
│  │  │  │ AuditTrail    │ │         │  │ activity.json │ │            │ │
│  │  │  │ Model         │ │         │  │               │ │            │ │
│  │  │  │               │ │         │  │  [{          │ │            │ │
│  │  │  │ • timestamp   │ │         │  │    action,   │ │            │ │
│  │  │  │ • actor       │ │    ◄───►│  │    time,     │ │            │ │
│  │  │  │ • action      │ │         │  │    status,   │ │            │ │
│  │  │  │ • entity      │ │         │  │    details   │ │            │ │
│  │  │  │ • status      │ │         │  │  }]          │ │            │ │
│  │  │  │ • details     │ │         │  │               │ │            │ │
│  │  │  └───────────────┘ │         │  └───────────────┘ │            │ │
│  │  │                     │         │                     │            │ │
│  │  └─────────────────────┘         └─────────────────────┘            │ │
│  │                                                                        │ │
│  └──────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagrams

### 1. Account Details Loading Flow

```
User Opens Settings Page
         │
         ▼
useEffect Hook Triggers
         │
         ├─► loadAccountDetails()
         │           │
         │           ▼
         │   settingsService.getAccountDetails()
         │           │
         │           ▼
         │   GET /v1/settings/account (JWT Token)
         │           │
         │           ▼
         │   authenticate middleware
         │           │
         │           ├─► Extract user from JWT
         │           │
         │           ▼
         │   Try MongoDB: User.findOne({ email })
         │           │
         │           ├─► Found ──► Return user data
         │           │
         │           └─► Not Found ──► Try File Store
         │                               │
         │                               ▼
         │                       Read users.json
         │                               │
         │                               ├─► Found ──► Return user data
         │                               │
         │                               └─► Not Found ──► 404 Error
         │           
         ▼
setAccountDetails(data)
         │
         ▼
UI Renders Account Card
```

---

### 2. Activity History Loading Flow

```
User Opens Settings Page
         │
         ▼
useEffect Hook Triggers
         │
         └─► loadActivityLogs()
                     │
                     ▼
         settingsService.getActivityLogs()
                     │
                     ▼
         GET /v1/settings/activity (JWT Token)
                     │
                     ▼
         authenticate middleware
                     │
                     ▼
         Try MongoDB: AuditTrail.find({
              $or: [
                { 'actor.email': userEmail },
                { 'entity.email': userEmail },
                { 'entity.organizationName': orgName }
              ]
         })
         .sort({ timestamp: -1 })
         .limit(100)
                     │
                     ├─► Found Logs ──► Map & Return
                     │
                     └─► Empty/Error ──► Try File Store
                                              │
                                              ▼
                                      Read activity.json
                                              │
                                              ├─► Found ──► Filter & Return
                                              │
                                              └─► Empty ──► Return []
                     
                     ▼
         setActivityLogs(data.activities)
                     │
                     ▼
         UI Renders Activity List
```

---

### 3. Password Change Flow

```
User Fills Password Form
         │
         ├─► Current Password
         ├─► New Password
         └─► Confirm New Password
                     │
                     ▼
         User Clicks "Update Password"
                     │
                     ▼
         handlePasswordChange(e)
                     │
                     ├─► Validate: All fields filled?
                     ├─► Validate: New password >= 6 chars?
                     └─► Validate: Passwords match?
                                  │
                                  ▼ (All Valid)
         setChangingPassword(true)
                     │
                     ▼
         settingsService.changePassword(current, new, confirm)
                     │
                     ▼
         POST /v1/settings/password/change (JWT Token)
                     │
                     ▼
         authenticate middleware
                     │
                     ▼
         Server Validation:
         ├─► Check: All fields present?
         ├─► Check: Passwords match?
         └─► Check: New password >= 6 chars?
                     │
                     ▼ (All Valid)
         Fetch User: User.findOne({ email })
                     │
                     ▼
         Verify Current Password:
         bcrypt.compare(currentPassword, user.password)
                     │
                     ├─► Invalid ──┐
                     │             │
                     │             ▼
                     │    Log Audit: password.change.failed
                     │             │
                     │             ▼
                     │    Return 400: "Current password is incorrect"
                     │
                     ▼ (Valid)
         Hash New Password:
         bcrypt.hash(newPassword, 10)
                     │
                     ▼
         Update User:
         user.password = hashedPassword
         user.save()
                     │
                     ▼
         Log Audit: password.change.success
                     │
                     ▼
         Return 200: { message: "Password updated successfully" }
                     │
                     ▼
         Client Receives Success
                     │
                     ├─► Toast: "Password updated successfully"
                     ├─► Clear form fields
                     ├─► setChangingPassword(false)
                     └─► Reload activity logs (shows new audit entry)
```

---

## 🔐 Security Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                              │
└─────────────────────────────────────────────────────────────────┘

Level 1: Client-Side Validation
├─► Check: All fields filled
├─► Check: Password length >= 6
├─► Check: Passwords match
└─► Prevent: Empty submissions

Level 2: Network Security
├─► HTTPS: Encrypted transmission (production)
├─► JWT Token: Attached to all requests
├─► CORS: Configured origins only
└─► Headers: Authorization: Bearer <token>

Level 3: Server Authentication
├─► Middleware: authenticate()
├─► Verify: JWT signature
├─► Extract: User info from token payload
├─► Reject: Invalid/expired tokens
└─► Attach: req.user = { email, roles }

Level 4: Authorization
├─► Check: User owns the resource
├─► Filter: Activity logs by user email/org
├─► Restrict: Account access to self only
└─► Prevent: Unauthorized data access

Level 5: Password Security
├─► Current Password Verification
│   ├─► Fetch: Hashed password from DB
│   ├─► Compare: bcrypt.compare(input, hash)
│   ├─► Timing-safe: Prevents timing attacks
│   └─► Log: Failed attempts
│
├─► New Password Hashing
│   ├─► Algorithm: bcrypt
│   ├─► Salt Rounds: 10 (2^10 iterations)
│   ├─► Unique Salt: Generated per password
│   └─► One-way: Cannot be reversed
│
└─► Storage
    ├─► Never Store: Plain text passwords
    ├─► Never Return: Password hashes in API
    ├─► Never Log: Passwords in logs
    └─► Secure: Database encryption at rest

Level 6: Audit Logging
├─► Log: All password change attempts
├─► Include: Timestamp, user, status
├─► Monitor: Failed attempt patterns
├─► Alert: Suspicious activity
└─► Compliance: ISO 27001 requirements
```

---

## 📊 Component Hierarchy

```
SettingsPage
│
├─── Header Section
│    ├─── Back Button (→ /dashboard)
│    ├─── Title: "Organization Settings"
│    └─── Shield Icon
│
├─── Main Content (Grid Layout)
│    │
│    ├─── Left Column
│    │    │
│    │    └─── Account Information Card
│    │         ├─── Header: "Account Information"
│    │         │
│    │         └─── Content
│    │              ├─── Email Field (with icon)
│    │              │    ├─── Label: "Email (Login ID)"
│    │              │    ├─── Value: user.email
│    │              │    └─── Note: "Cannot be changed"
│    │              │
│    │              ├─── Name Field (if exists)
│    │              ├─── Organization Field (if exists)
│    │              ├─── Job Title Field (if exists)
│    │              ├─── Creation Date Field (if exists)
│    │              ├─── Last Login Field (if exists)
│    │              │
│    │              └─── Status Badges
│    │                   ├─── Status Badge (ACTIVE/INACTIVE)
│    │                   └─── Role Badges (USER/ADMIN/OWNER)
│    │
│    └─── Right Column
│         │
│         └─── Password Change Card
│              ├─── Header: "Change Password"
│              │
│              └─── Form
│                   ├─── Current Password Input
│                   │    ├─── Label: "Current Password *"
│                   │    ├─── Input (type: password/text)
│                   │    └─── Show/Hide Toggle (Eye Icon)
│                   │
│                   ├─── New Password Input
│                   │    ├─── Label: "New Password *"
│                   │    ├─── Input (type: password/text)
│                   │    ├─── Show/Hide Toggle (Eye Icon)
│                   │    └─── Hint: "Minimum 6 characters"
│                   │
│                   ├─── Confirm Password Input
│                   │    ├─── Label: "Confirm New Password *"
│                   │    ├─── Input (type: password/text)
│                   │    └─── Show/Hide Toggle (Eye Icon)
│                   │
│                   ├─── Submit Button
│                   │    ├─── Icon: Lock
│                   │    ├─── Text: "Update Password"
│                   │    └─── State: Disabled while loading
│                   │
│                   └─── Security Note
│                        └─── Message: "User stays logged in"
│
└─── Activity History Section (Full Width)
     │
     └─── Activity History Card
          ├─── Header: "Activity History"
          ├─── Subheader: "Recent actions and events"
          │
          └─── Content
               ├─── Empty State (if no activities)
               │    ├─── Icon: Activity
               │    └─── Message: "No activity recorded yet"
               │
               └─── Activity List (if activities exist)
                    └─── Scrollable Container (max-height: 500px)
                         │
                         └─── Activity Items (forEach)
                              ├─── Status Icon (color-coded)
                              ├─── Action Name (bold)
                              ├─── Description
                              └─── Timestamp (with Clock icon)
```

---

## 🎨 Color Scheme

```
┌─────────────────────────────────────────────────────────────┐
│                      COLOR PALETTE                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Primary Colors:                                            │
│  ├─ Blue (#3B82F6)      - Primary buttons, links           │
│  ├─ Dark Gray (#111827)  - Headings, primary text          │
│  └─ Medium Gray (#6B7280) - Secondary text, labels         │
│                                                             │
│  Status Colors:                                             │
│  ├─ Success                                                 │
│  │   ├─ Icon: #10B981 (Green)                             │
│  │   └─ Background: #D1FAE5 (Light Green)                 │
│  │                                                          │
│  ├─ Error                                                   │
│  │   ├─ Icon: #EF4444 (Red)                               │
│  │   └─ Background: #FEE2E2 (Light Red)                   │
│  │                                                          │
│  ├─ Warning                                                 │
│  │   ├─ Icon: #F59E0B (Orange)                            │
│  │   └─ Background: #FEF3C7 (Light Yellow)                │
│  │                                                          │
│  └─ Info                                                    │
│      ├─ Icon: #3B82F6 (Blue)                              │
│      └─ Background: #DBEAFE (Light Blue)                  │
│                                                             │
│  UI Elements:                                               │
│  ├─ Card Background: #FFFFFF (White)                       │
│  ├─ Page Background: #F3F4F6 (Light Gray)                 │
│  ├─ Border: #E5E7EB (Gray-200)                            │
│  ├─ Input Border: #D1D5DB (Gray-300)                      │
│  └─ Disabled: #9CA3AF (Gray-400)                          │
│                                                             │
│  Badge Colors:                                              │
│  ├─ Active Status                                          │
│  │   ├─ Background: #D1FAE5                               │
│  │   └─ Text: #065F46                                     │
│  │                                                          │
│  ├─ Role Badge                                             │
│  │   ├─ Background: #DBEAFE                               │
│  │   └─ Text: #1E40AF                                     │
│  │                                                          │
│  └─ Inactive Status                                        │
│      ├─ Background: #FEE2E2                               │
│      └─ Text: #991B1B                                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📱 Responsive Breakpoints

```
┌──────────────────────────────────────────────────────┐
│               RESPONSIVE LAYOUT                      │
├──────────────────────────────────────────────────────┤
│                                                      │
│  Desktop (> 1024px)                                  │
│  ┌────────────────────────────────────────────────┐│
│  │  [Account Card]    [Password Card]             ││
│  │                                                 ││
│  │  [Activity History - Full Width]               ││
│  └────────────────────────────────────────────────┘│
│                                                      │
│  Tablet (768px - 1024px)                            │
│  ┌────────────────────────────────────────────────┐│
│  │  [Account Card]                                 ││
│  │  [Password Card]                                ││
│  │  [Activity History - Full Width]               ││
│  └────────────────────────────────────────────────┘│
│                                                      │
│  Mobile (< 768px)                                   │
│  ┌────────────────────────────────────────────────┐│
│  │  [Account Card]                                 ││
│  │                                                 ││
│  │  [Password Card]                                ││
│  │                                                 ││
│  │  [Activity History]                            ││
│  └────────────────────────────────────────────────┘│
│                                                      │
│  Grid System:                                        │
│  grid-template-columns: repeat(auto-fit,            │
│                         minmax(500px, 1fr))         │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## ✅ Checklist for Deployment

```
Backend Checklist:
├─ [✓] settings.js route created
├─ [✓] Routes registered in app.js
├─ [✓] authenticate middleware applied
├─ [✓] User model integration complete
├─ [✓] AuditTrail model integration complete
├─ [✓] bcrypt for password hashing
├─ [✓] Password verification logic
├─ [✓] File store fallback implemented
├─ [✓] Error handling complete
├─ [✓] Audit logging functional
└─ [✓] API tested with Postman

Frontend Checklist:
├─ [✓] SettingsPage.jsx created
├─ [✓] settingsService.js created
├─ [✓] Route added to App.jsx
├─ [✓] Dashboard integration complete
├─ [✓] JWT token interceptor working
├─ [✓] Loading states implemented
├─ [✓] Error handling complete
├─ [✓] Toast notifications working
├─ [✓] Form validation complete
├─ [✓] Show/Hide password toggles
└─ [✓] Responsive design verified

Security Checklist:
├─ [✓] JWT authentication enforced
├─ [✓] Password hashing with bcrypt
├─ [✓] Current password verification
├─ [✓] Failed attempts logged
├─ [✓] No passwords in responses
├─ [✓] No passwords in logs
├─ [✓] HTTPS ready (production)
├─ [✓] CORS configured
├─ [✓] Input validation (client + server)
└─ [✓] Audit trail complete

Documentation Checklist:
├─ [✓] Technical documentation
├─ [✓] Quick start guide
├─ [✓] Testing scenarios
├─ [✓] API specifications
├─ [✓] Architecture diagrams
├─ [✓] Security details
├─ [✓] Troubleshooting guide
└─ [✓] Implementation summary

Quality Checklist:
├─ [✓] Zero compilation errors
├─ [✓] Clean code structure
├─ [✓] Proper error handling
├─ [✓] Comprehensive logging
├─ [✓] User-friendly messages
├─ [✓] Accessible design
├─ [✓] Responsive layout
└─ [✓] Production ready
```

---

**Status: COMPLETE ✅**  
**Ready for Testing & Deployment**
