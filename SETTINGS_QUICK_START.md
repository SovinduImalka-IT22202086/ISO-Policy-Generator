# 🚀 Organization Settings - Quick Start Guide

## Accessing the Settings Page

### Option 1: From Dashboard
1. Login to the application
2. Go to **Dashboard** (`/dashboard`)
3. Click **Settings** in the left sidebar
4. Click **"Open Settings"** button
5. You'll be redirected to `/settings`

### Option 2: Direct URL
- Navigate directly to: `http://localhost:5173/settings`

---

## ✅ Testing Checklist

### 1. View Account Details
**Steps:**
1. Login with your account
2. Navigate to Settings page
3. Look at the **"Account Information"** card

**Expected Results:**
- ✅ Email is displayed (your login email)
- ✅ Email has note: "This field cannot be changed"
- ✅ Organization name is shown (if set)
- ✅ Account status badge displays (e.g., "ACTIVE")
- ✅ Role badges display (e.g., "USER", "ADMIN")
- ✅ Creation date is formatted properly
- ✅ Last login timestamp is shown

---

### 2. View Activity History
**Steps:**
1. On Settings page, scroll to **"Activity History"** section
2. View the list of activities

**Expected Results:**
- ✅ Activities are listed in reverse chronological order (newest first)
- ✅ Each activity shows:
  - Icon with status color (green=success, red=error, yellow=warning, blue=info)
  - Action name (e.g., "Assessment completed")
  - Description
  - Timestamp in readable format
- ✅ If no activities, shows empty state: "No activity recorded yet"

**Generate More Activities:**
To populate activity logs, perform these actions:
1. Complete an assessment → Creates "Assessment completed" log
2. Generate policies → Creates "Policies generated" log
3. Download a document → Creates "Document downloaded" log
4. Change password → Creates "Password changed" log

---

### 3. Change Password (Success Case)
**Steps:**
1. In the **"Change Password"** card, fill in:
   - **Current Password:** Your actual current password
   - **New Password:** `newpass123` (or any password 6+ chars)
   - **Confirm New Password:** `newpass123` (same as above)
2. Click **"Update Password"** button

**Expected Results:**
- ✅ Button text changes to "Updating Password..." (disabled)
- ✅ After ~1 second, success toast appears: "Password updated successfully"
- ✅ Form fields are cleared
- ✅ Activity History refreshes automatically
- ✅ New activity log appears: "password.change.success"
- ✅ You remain logged in (no redirect)

**Test Show/Hide Toggles:**
- Click the eye icon next to each password field
- ✅ Password text becomes visible/hidden

---

### 4. Change Password (Error Cases)

#### Test 4a: Wrong Current Password
**Steps:**
1. Enter **incorrect** current password
2. Enter valid new password and confirmation
3. Click "Update Password"

**Expected Results:**
- ❌ Error toast: "Current password is incorrect"
- ✅ Form is NOT cleared
- ✅ Activity log shows: "password.change.failed"

---

#### Test 4b: New Password Too Short
**Steps:**
1. Enter correct current password
2. Enter new password: `12345` (only 5 chars)
3. Enter same in confirmation
4. Click "Update Password"

**Expected Results:**
- ❌ Error toast: "New password must be at least 6 characters"
- ✅ Form is NOT cleared

---

#### Test 4c: Passwords Don't Match
**Steps:**
1. Enter correct current password
2. Enter new password: `newpass123`
3. Enter confirmation: `differentpass` (different)
4. Click "Update Password"

**Expected Results:**
- ❌ Error toast: "New passwords do not match"
- ✅ Form is NOT cleared

---

#### Test 4d: Empty Fields
**Steps:**
1. Leave all fields empty
2. Click "Update Password"

**Expected Results:**
- ❌ Browser validation or error toast: "All password fields are required"

---

### 5. Navigation
**Steps:**
1. Click **"Back to Dashboard"** button (top-left)

**Expected Results:**
- ✅ Redirected to `/dashboard`
- ✅ Can click "Settings" in sidebar to return

---

### 6. Loading States
**Steps:**
1. Open Settings page with Network tab open (slow 3G)
2. Observe loading states

**Expected Results:**
- ✅ "Loading account details..." appears initially
- ✅ "Loading activity logs..." appears initially
- ✅ Button shows "Updating Password..." while submitting

---

## 🧪 Test Scenarios

### Scenario 1: New User
**Expected Behavior:**
- Account details show basic info (email, roles)
- Activity history is empty or shows only "user.login"
- Password can be changed (if set)

---

### Scenario 2: Active User
**Expected Behavior:**
- Account details fully populated
- Activity history shows multiple entries
- Can change password successfully
- Old activities are preserved after password change

---

### Scenario 3: Admin User
**Expected Behavior:**
- Role badge shows "ADMIN" or "OWNER"
- Activity history may show admin actions
- Same password change functionality

---

## 🎬 Demo Flow

### Complete Walkthrough (5 minutes)
1. **Login:** `ztech@ztech.com` / your password
2. **Navigate:** Dashboard → Settings tab → "Open Settings"
3. **View Account:** Verify email, organization, status
4. **View Activity:** Scroll through activity history
5. **Change Password:**
   - Current: [your current password]
   - New: `TestPass123`
   - Confirm: `TestPass123`
   - Submit → See success toast
6. **Verify:** Check activity log for "password.change.success"
7. **Test Login:** Logout and login with new password
8. **Back:** Return to Settings, verify activity log updated

---

## 📸 Expected Screenshots

### 1. Settings Page - Account Information
```
┌─────────────────────────────────────────┐
│ 🔐 Account Information                  │
├─────────────────────────────────────────┤
│ 📧 Email (Login ID)                     │
│    ztech@ztech.com                      │
│    This field cannot be changed         │
│                                         │
│ 👤 Name                                 │
│    John Doe                             │
│                                         │
│ 🏢 Organization                         │
│    ZTech (pvt) LTD                      │
│                                         │
│ 📅 Account Created                      │
│    Jan 10, 2025, 02:30 PM               │
│                                         │
│ [ACTIVE] [USER]                         │
└─────────────────────────────────────────┘
```

### 2. Settings Page - Activity History
```
┌─────────────────────────────────────────┐
│ 📊 Activity History                     │
├─────────────────────────────────────────┤
│ ✅ password.change.success              │
│    Password updated successfully        │
│    🕒 Jan 13, 2025, 03:45 PM            │
├─────────────────────────────────────────┤
│ ✅ Assessment completed                 │
│    User finished assessment             │
│    🕒 Jan 13, 2025, 02:30 PM            │
├─────────────────────────────────────────┤
│ ℹ️ user.login                           │
│    User logged in                       │
│    🕒 Jan 13, 2025, 02:15 PM            │
└─────────────────────────────────────────┘
```

### 3. Password Change Form
```
┌─────────────────────────────────────────┐
│ 🔒 Change Password                      │
├─────────────────────────────────────────┤
│ Current Password *                      │
│ [••••••••••]                     [👁]   │
│                                         │
│ New Password *                          │
│ [••••••••••]                     [👁]   │
│ Minimum 6 characters                    │
│                                         │
│ Confirm New Password *                  │
│ [••••••••••]                     [👁]   │
│                                         │
│ [🔒 Update Password]                    │
│                                         │
│ ⚠️ Security Note: After changing your   │
│    password, you'll remain logged in    │
└─────────────────────────────────────────┘
```

---

## ⚡ Quick Commands

### Start Development Servers
```powershell
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend  
cd client
npm run dev
```

### Test URLs
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/v1`
- Settings Page: `http://localhost:5173/settings`

### API Endpoints (for Postman)
```
GET    /v1/settings/account
GET    /v1/settings/activity
POST   /v1/settings/password/change
```

---

## 🐛 Troubleshooting

### Issue: "Failed to load account details"
**Solution:** 
- Check backend is running
- Verify JWT token in localStorage
- Check browser console for errors

### Issue: "Current password is incorrect" (but password is correct)
**Solution:**
- Password may not be set in database
- Try password reset or check users.json file

### Issue: No activity logs showing
**Solution:**
- Perform some actions (assessment, generate docs)
- Check if MongoDB is connected
- Verify activity.json file exists

### Issue: 404 Not Found
**Solution:**
- Verify route is added to App.jsx
- Check URL spelling: `/settings` not `/setting`
- Clear browser cache

---

## ✨ Success Indicators

You'll know it's working when:
- ✅ Settings page loads without errors
- ✅ Account details display correctly
- ✅ Activity history shows past actions
- ✅ Password change works (success message + activity log)
- ✅ Wrong password shows error message
- ✅ All validation works as expected
- ✅ Navigation works smoothly
- ✅ No console errors

---

## 📞 Need Help?

1. Check console logs (F12)
2. Review ORGANIZATION_SETTINGS_DOCUMENTATION.md
3. Verify backend logs for errors
4. Test API endpoints with Postman
5. Check MongoDB connection

---

**Happy Testing! 🎉**
