# Organization Settings Page - Complete Documentation

## 📋 Overview

The Organization Settings Page is a comprehensive feature that allows organizations to manage their account details, view activity history, and change passwords securely. This feature provides a centralized location for all account management tasks.

---

## 🎯 Features Implemented

### 1. **Account Details Display**
- Shows organization's login email (fetched from database)
- Displays optional profile details:
  - Full Name
  - Organization Name
  - Job Title
  - Account Status (Active/Inactive/Suspended)
  - User Roles
  - Account Creation Date
  - Last Login Date
- Email field is **non-editable** (displayed with note)
- All fields are fetched from the database/file store
- Real-time data loading with loading states

### 2. **Activity History / Audit Logs**
- Displays comprehensive audit trail of user actions
- Shows entries such as:
  - "Assessment completed on [date/time]"
  - "Policies generated on [date/time]"
  - "Downloaded file on [date/time]"
  - "Password changed on [date/time]"
- Fetches audit records from database (organization_audit_logs table)
- Records are linked by organization_id/user email
- Color-coded status indicators:
  - ✅ **Success** - Green background
  - ❌ **Error/Failure** - Red background
  - ⚠️ **Warning** - Yellow background
  - ℹ️ **Info** - Blue background
- Scrollable list with most recent activities first
- Timestamps formatted in readable format
- Falls back to file-based activity store if DB unavailable

### 3. **Password Change Functionality**
- Three input fields:
  - **Current Password** (required)
  - **New Password** (required, minimum 6 characters)
  - **Confirm New Password** (required, must match)
- **Show/Hide Password** toggles for all fields
- **Security Validation:**
  - Verifies current password against hashed database password
  - Uses bcrypt for secure password comparison
  - If current password is incorrect, shows error: "Current password is incorrect"
  - Password must be at least 6 characters
  - Confirms new password matches confirmation
- **Password Update:**
  - Hashes new password with bcrypt (10 salt rounds)
  - Updates password in database or file store
  - Shows success message: "Password updated successfully"
  - Automatically logs the password change event in audit trail
  - User remains logged in after password change
- **Error Handling:**
  - Failed attempts are logged to audit trail
  - Clear error messages for all validation failures
  - Form is cleared after successful change

---

## 🏗️ Technical Architecture

### Backend Implementation

#### **Route: `/v1/settings`**
Location: `server/src/routes/settings.js`

**Endpoints:**

1. **GET `/settings/account`** - Get account details
   - Authentication: Required (authenticate middleware)
   - Returns: User account information (email, name, org, roles, etc.)
   - Fallback: File-based user store if DB unavailable

2. **GET `/settings/activity`** - Get activity logs
   - Authentication: Required (authenticate middleware)
   - Returns: Array of activity/audit log entries
   - Filters: By user email and organization name
   - Limit: 100 most recent entries
   - Fallback: File-based activity store if DB unavailable

3. **POST `/settings/password/change`** - Change password
   - Authentication: Required (authenticate middleware)
   - Body: `{ currentPassword, newPassword, confirmNewPassword }`
   - Validation:
     - All fields required
     - New password minimum 6 characters
     - New passwords must match
     - Current password must be correct
   - Security:
     - Uses bcrypt.compare() for password verification
     - Uses bcrypt.hash() with 10 salt rounds for new password
   - Audit Logging:
     - Success: Logs "password.change.success"
     - Failure: Logs "password.change.failed"
   - Fallback: File-based user store if DB unavailable

#### **Database Models Used**

1. **User Model** (`server/src/models/User.js`)
   ```javascript
   {
     email: String (required, unique),
     name: String,
     password: String (hashed),
     roles: [String],
     status: String (active/inactive/suspended),
     lastLogin: Date,
     organizationName: String,
     jobTitle: String,
     createdAt: Date
   }
   ```

2. **AuditTrail Model** (`server/src/models/AuditTrail.js`)
   ```javascript
   {
     timestamp: Date,
     actor: {
       email: String,
       ...
     },
     action: String,
     entity: Mixed,
     status: String (info/success/error/warning),
     details: String
   }
   ```

#### **File Store Fallback**
- **Users:** `server/src/data/users.json`
- **Activity:** `server/src/data/activity.json`
- Automatically falls back when MongoDB is unavailable
- Maintains same data structure

### Frontend Implementation

#### **Component: `SettingsPage.jsx`**
Location: `client/src/pages/SettingsPage.jsx`

**State Management:**
```javascript
// Account details
const [accountDetails, setAccountDetails] = useState(null);
const [loadingAccount, setLoadingAccount] = useState(true);

// Activity logs
const [activityLogs, setActivityLogs] = useState([]);
const [loadingActivity, setLoadingActivity] = useState(true);

// Password change
const [passwordForm, setPasswordForm] = useState({
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: ''
});
const [showPasswords, setShowPasswords] = useState({
  current: false,
  new: false,
  confirm: false
});
const [changingPassword, setChangingPassword] = useState(false);
```

**Key Functions:**
- `loadAccountDetails()` - Fetches user account data
- `loadActivityLogs()` - Fetches audit trail
- `handlePasswordChange()` - Handles password update
- `togglePasswordVisibility()` - Toggles password visibility
- `formatDate()` - Formats timestamps
- `getActivityIcon()` - Returns status icon
- `getActivityColor()` - Returns status background color

**UI Components:**
1. **Header Section**
   - Back to Dashboard button
   - Page title: "Organization Settings"
   - ISO 27001 shield icon

2. **Account Information Card**
   - Email (non-editable with note)
   - Name
   - Organization Name
   - Job Title
   - Creation Date
   - Last Login
   - Status badges (Active/Inactive)
   - Role badges (User/Admin/Owner)

3. **Password Change Card**
   - Current password input with show/hide
   - New password input with show/hide
   - Confirm password input with show/hide
   - Submit button (disabled while loading)
   - Security note about remaining logged in

4. **Activity History Card (Full Width)**
   - Scrollable list (max-height: 500px)
   - Each entry shows:
     - Status icon (color-coded)
     - Action name
     - Description
     - Timestamp
   - Color-coded backgrounds by status
   - Empty state with icon

#### **Service: `settingsService.js`**
Location: `client/src/services/settingsService.js`

**API Methods:**
```javascript
export const settingsService = {
  getAccountDetails: async () => {
    // GET /settings/account
  },
  
  getActivityLogs: async () => {
    // GET /settings/activity
  },
  
  changePassword: async (currentPassword, newPassword, confirmNewPassword) => {
    // POST /settings/password/change
  }
};
```

#### **Routing**
Updated `App.jsx`:
```jsx
<Route path="/settings" element={
  <ProtectedRoute>
    <SettingsPage />
  </ProtectedRoute>
} />
```

#### **Dashboard Integration**
Updated `DashboardPage.jsx`:
- Settings tab now shows link to dedicated Settings page
- "Open Settings" button navigates to `/settings`
- Removed inline settings display

---

## 🔐 Security Features

### Password Security
1. **Hashing:** bcrypt with 10 salt rounds
2. **Verification:** Secure password comparison using bcrypt.compare()
3. **Storage:** Only hashed passwords stored in database/file
4. **Validation:** Minimum 6 characters required
5. **Audit Trail:** All password change attempts logged (success/failure)

### Authentication
1. **JWT Token:** Required for all settings endpoints
2. **Middleware:** `authenticate` middleware validates token
3. **User Context:** Extracts user info from JWT payload
4. **Session Persistence:** User remains logged in after password change

### Data Privacy
1. **Email Non-Editable:** Prevents email hijacking
2. **Sensitive Data Exclusion:** Password never returned in API responses
3. **User Filtering:** Activity logs filtered by user/organization only
4. **Authorization:** Users can only access their own data

---

## 📊 Activity Log Events

The following events are automatically logged:

### User Actions
- `user.login` - User logged in
- `user.logout` - User logged out
- `password.change.success` - Password changed successfully
- `password.change.failed` - Failed password change attempt

### Organization Actions
- `Organization created` - New organization registered
- `organization.profile.updated` - Organization details updated

### Assessment Actions
- `Assessment started` - User began assessment
- `Assessment completed` - User finished assessment
- `assessment.submitted` - Assessment answers submitted

### Document Actions
- `Policies generated` - Documents generated
- `Document downloaded` - File downloaded
- `policies.selected` - User selected policies
- `document.created` - New document created

### Admin Actions (if applicable)
- `admin.user.created` - Admin created user
- `admin.user.updated` - Admin updated user
- `admin.template.uploaded` - Admin uploaded template

---

## 🎨 UI/UX Features

### Visual Design
- **Color Scheme:**
  - Primary: Blue (#3B82F6)
  - Success: Green (#10B981)
  - Error: Red (#EF4444)
  - Warning: Yellow (#F59E0B)
  - Info: Blue (#3B82F6)
- **Typography:**
  - Headings: Bold, dark gray
  - Body: Regular, medium gray
  - Labels: Small, uppercase

### Responsive Layout
- **Grid System:** CSS Grid with auto-fit columns (min 500px)
- **Cards:** White background, rounded corners, shadow
- **Full Width:** Activity history spans full width
- **Mobile Ready:** Adapts to smaller screens

### Loading States
- **Skeleton Loaders:** "Loading account details..." placeholders
- **Disabled Buttons:** Buttons disabled while processing
- **Loading Text:** Dynamic button text during operations

### User Feedback
- **Toast Notifications:** 
  - Success (green)
  - Error (red)
  - Duration: 4 seconds
- **Inline Messages:**
  - Field validation hints
  - Security notes
  - Empty states
- **Status Indicators:**
  - Active/Inactive badges
  - Role badges
  - Activity status icons

### Accessibility
- **Semantic HTML:** Proper heading hierarchy
- **Icon Labels:** Icons paired with text
- **Color Contrast:** WCAG compliant colors
- **Focus States:** Visible focus indicators
- **Keyboard Navigation:** Full keyboard support

---

## 🧪 Testing Guide

### Manual Testing Checklist

#### Account Details
- [ ] Login and navigate to Settings page
- [ ] Verify email is displayed correctly
- [ ] Verify email has "cannot be changed" note
- [ ] Check all profile fields are populated
- [ ] Verify status badge shows correct state
- [ ] Verify role badges display all user roles
- [ ] Check timestamps are formatted correctly

#### Activity History
- [ ] Verify activity logs load on page load
- [ ] Perform an action (e.g., complete assessment)
- [ ] Refresh and verify new activity appears
- [ ] Check activities are in reverse chronological order
- [ ] Verify color coding matches status types
- [ ] Test scrolling in activity list
- [ ] Verify empty state when no activities

#### Password Change
- [ ] Enter incorrect current password → Should show error
- [ ] Enter new password < 6 chars → Should show error
- [ ] Enter mismatched passwords → Should show error
- [ ] Enter correct data → Should succeed
- [ ] Verify success toast notification appears
- [ ] Check activity log shows password change event
- [ ] Verify form clears after successful change
- [ ] Test show/hide password toggles
- [ ] Verify user remains logged in

#### Navigation
- [ ] Click "Back to Dashboard" → Should return to dashboard
- [ ] Click "Settings" in sidebar → Should navigate to settings
- [ ] Verify page loads with loading states first

#### Error Handling
- [ ] Disconnect from backend → Should show error toasts
- [ ] Enter invalid token → Should redirect to login
- [ ] Submit empty password form → Should validate fields

### API Testing (Postman/curl)

**Get Account Details:**
```bash
GET http://localhost:5000/v1/settings/account
Authorization: Bearer YOUR_JWT_TOKEN
```

**Get Activity Logs:**
```bash
GET http://localhost:5000/v1/settings/activity
Authorization: Bearer YOUR_JWT_TOKEN
```

**Change Password:**
```bash
POST http://localhost:5000/v1/settings/password/change
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword456",
  "confirmNewPassword": "newpassword456"
}
```

---

## 🚀 Deployment Notes

### Environment Variables
No additional environment variables required. Uses existing:
- `VITE_API_URL` - API base URL (client)
- `MONGODB_URI` - Database connection (server)

### Database Migrations
No migrations needed. Uses existing User and AuditTrail models.

### File Permissions
Ensure write permissions for:
- `server/src/data/users.json`
- `server/src/data/activity.json`

### Production Checklist
- [ ] Verify password hashing is working (bcrypt)
- [ ] Test with MongoDB connected
- [ ] Test with MongoDB disconnected (file fallback)
- [ ] Verify JWT authentication is enforced
- [ ] Check audit logging is functioning
- [ ] Test CORS configuration
- [ ] Verify HTTPS for production (password security)
- [ ] Review rate limiting on password change endpoint
- [ ] Monitor failed password attempt logs

---

## 📁 File Structure

```
iso27001-policy-generator/
├── client/
│   └── src/
│       ├── pages/
│       │   └── SettingsPage.jsx          [NEW]
│       ├── services/
│       │   └── settingsService.js        [NEW]
│       └── App.jsx                       [UPDATED]
│
└── server/
    └── src/
        ├── routes/
        │   └── settings.js               [NEW]
        ├── models/
        │   ├── User.js                   [EXISTING]
        │   └── AuditTrail.js            [EXISTING]
        └── app.js                        [UPDATED]
```

---

## 🔄 Future Enhancements

### Potential Features
1. **Profile Editing:** Allow users to edit name, job title, etc.
2. **2FA/MFA:** Add two-factor authentication setup
3. **API Keys:** Generate API keys for integrations
4. **Notification Preferences:** Email notification settings
5. **Session Management:** View and revoke active sessions
6. **Export Data:** Download all user data (GDPR compliance)
7. **Delete Account:** Account deletion with confirmation
8. **Password History:** Prevent reusing recent passwords
9. **Password Strength Meter:** Visual indicator during password change
10. **Activity Filtering:** Filter logs by date range, action type

### Optimization Ideas
1. **Pagination:** For activity logs (currently limited to 100)
2. **Real-time Updates:** WebSocket for live activity feed
3. **Search:** Search activity history
4. **CSV Export:** Download activity logs
5. **Caching:** Cache account details with TTL

---

## 🐛 Known Issues / Limitations

1. **Activity Log Limit:** Currently limited to 100 most recent entries
2. **No Pagination:** Activity history loads all at once
3. **Basic Filtering:** Activity logs show all user actions (no filtering UI)
4. **Email Immutable:** Email cannot be changed (by design)
5. **File Store Basic:** File-based fallback doesn't support complex queries

---

## 📞 Support & Troubleshooting

### Common Issues

**Issue:** "Failed to load account details"
- **Cause:** Authentication token expired or invalid
- **Solution:** Log out and log in again

**Issue:** "Current password is incorrect"
- **Cause:** Wrong password entered or password not set
- **Solution:** Verify password or use password recovery

**Issue:** "Failed to fetch activity logs"
- **Cause:** Database connection issue
- **Solution:** Check MongoDB connection or verify file store exists

**Issue:** Activity logs empty
- **Cause:** No actions performed yet
- **Solution:** Perform actions (assessment, document generation) to populate

---

## ✅ Success Criteria

The feature is considered successful when:
- ✅ User can view their account details
- ✅ Email is displayed and marked as non-editable
- ✅ Activity history shows past actions with timestamps
- ✅ User can change password with current password verification
- ✅ Failed password attempts show appropriate error
- ✅ Successful password change is logged to activity
- ✅ All actions are audit logged
- ✅ UI is responsive and user-friendly
- ✅ Loading states are shown appropriately
- ✅ Error messages are clear and helpful
- ✅ No compilation errors
- ✅ Works with both DB and file store

---

## 📝 Developer Notes

### Code Style
- React functional components with hooks
- Inline CSS (consistent with existing codebase)
- Async/await for all API calls
- Proper error handling with try/catch
- Toast notifications for user feedback

### Best Practices Followed
1. **Security:** Bcrypt for passwords, JWT for auth
2. **Validation:** Both client and server-side validation
3. **Error Handling:** Graceful fallbacks, clear error messages
4. **Loading States:** Prevent double submissions
5. **Audit Trail:** Comprehensive logging of all actions
6. **Responsive Design:** Mobile-friendly layout
7. **Accessibility:** Semantic HTML, proper labels
8. **Code Reusability:** Shared service layer
9. **Documentation:** Comprehensive inline comments
10. **Testing:** Manual testing checklist provided

---

**Last Updated:** 2025-01-13  
**Version:** 1.0.0  
**Author:** ISO 27001 Policy Generator Development Team
