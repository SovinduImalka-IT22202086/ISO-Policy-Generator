# Activity History Filtering Fix

## Problem
The Activity History section in the Organization Settings page was showing **ALL activities in the organization**, including admin activities (like password resets performed by admins on other users), not just the activities performed **BY** the logged-in user.

### Example Issue
When viewing the Activity History as a regular user, the page displayed:
- ✅ User's own actions (login, password change, etc.)
- ❌ **Admin actions** like "admin.password.reset" (admin resetting another user's password)
- ❌ Other users' activities in the same organization

This violated the principle that **users should only see their OWN activity history**, not organization-wide activities.

## Root Cause
The activity filtering query in `server/src/routes/settings.js` was using a broad `$or` condition that included:
1. Activities where the user was the **actor** (performer)
2. Activities where the user was the **entity** (target)
3. **All activities in the organization** (by organization name)

```javascript
// OLD - INCORRECT QUERY
const logs = await AuditModel.find({
  $or: [
    { 'actor.email': userEmail },           // ✅ User performed the action
    { 'entity.email': userEmail },          // ✅ Action was done TO the user
    { 'entity.organizationName': actor.organizationName }  // ❌ ANY org activity
  ]
})
```

The third condition (`entity.organizationName`) was causing the issue because it would match:
- Admin resetting ANY user's password in the organization
- Admin creating/deleting users in the organization
- Other users' activities in the same organization

## Solution
Changed the query to **only show activities where the current user is the actor** (the person who performed the action).

### Backend Fix: `server/src/routes/settings.js`

#### 1. Database Query (MongoDB/Mongoose)
```javascript
// NEW - CORRECT QUERY
const logs = await AuditModel.find({
  'actor.email': userEmail  // Only show activities performed BY this user
})
.sort({ timestamp: -1 })
.limit(100)
.lean();
```

#### 2. File-Based Filtering (Fallback)
```javascript
// Filter activities for current user only
activities = activityData
  .filter(a => {
    if (!a.action || !a.time) return false;
    // Only show activities where the actor is the current user
    if (a.actor && a.actor.email === userEmail) return true;
    // Fallback for old format without actor
    if (!a.actor && a.email === userEmail) return true;
    return false;
  })
  .slice(0, 100)
  .map((a, idx) => ({
    id: idx + 1,
    action: a.action,
    description: a.details || a.action,
    timestamp: a.time,
    status: a.status || 'info'
  }));
```

## What Changed

### Before Fix
**User Activity History showed:**
- ✅ user.login
- ✅ user.password.change (self)
- ❌ admin.password.reset (admin resetting another user)
- ❌ admin.user.create
- ❌ admin.user.delete
- ❌ Other users' logins in the organization

### After Fix
**User Activity History shows ONLY:**
- ✅ user.login (user logged in)
- ✅ user.password.change (user changed their own password)
- ✅ user.document.upload (user uploaded a file)
- ✅ user.policy.generate (user generated a policy)

**Does NOT show:**
- ❌ Admin activities (password resets, user management)
- ❌ Other users' activities
- ❌ Organization-wide events not initiated by the user

## Testing

### Test Case 1: Regular User Activity
1. **Login as a regular user** (not admin)
2. Navigate to **Settings** page
3. View **Activity History** section
4. **Expected Result:** Only see activities you performed (logins, password changes, etc.)

### Test Case 2: Admin Activity Isolation
1. **Have an admin reset your password** (or perform some admin action)
2. **Login as the regular user**
3. Navigate to **Settings** page
4. View **Activity History** section
5. **Expected Result:** 
   - ✅ Should see your own login
   - ❌ Should NOT see "admin.password.reset" entry

### Test Case 3: Multiple Users in Organization
1. **Have multiple users in the same organization**
2. Each user performs some actions (login, change password, etc.)
3. **Login as User A**
4. Navigate to **Settings** page
5. **Expected Result:** Only see User A's activities, not User B's activities

## Implementation Details

### AuditTrail Schema
The AuditTrail model has the following structure:
```javascript
{
  timestamp: Date,
  actor: {          // The person WHO performed the action
    email: String,
    name: String,
    // ... other fields
  },
  action: String,   // e.g., "user.login", "user.password.change"
  entity: {         // The target/subject of the action (if applicable)
    email: String,
    // ... other fields
  },
  status: String,   // "success", "error", "warning", "info"
  details: String   // Human-readable description
}
```

### Key Field: `actor.email`
The `actor.email` field identifies **who performed the action**, which is exactly what we need to filter by for user-specific activity history.

### Edge Cases Handled
1. **Missing actor field**: Fallback to legacy `email` field
2. **No activities**: Returns empty array (not an error)
3. **File-based storage**: Same filtering logic applied to JSON file fallback

## Privacy & Security Benefits

### 1. Data Privacy
Users can only see their own activities, protecting other users' privacy within the organization.

### 2. Audit Trail Integrity
Admin activities remain in the audit trail (in the database), but are not exposed to regular users in their personal activity history.

### 3. Clear Separation of Concerns
- **User Activity History** = Actions performed BY the user
- **Organization Audit Trail** (admin-only) = All activities in the organization

### 4. Compliance
Aligns with data privacy principles where users should only access information relevant to them.

## Future Enhancements

Consider implementing these features in the future:

### 1. Admin Organization-Wide Audit Log
Create a separate admin-only page that shows ALL activities in the organization:
```
GET /v1/admin/audit-logs
- Requires admin role
- Shows all activities for all users in the organization
```

### 2. Activity Categories
Filter activities by type:
- Authentication (login, logout)
- Password Management (change, reset)
- Document Management (upload, download, delete)
- Policy Generation

### 3. Date Range Filtering
Allow users to filter their activity history by date range:
```
GET /v1/settings/activity?startDate=2025-01-01&endDate=2025-10-13
```

### 4. Export Activity History
Allow users to download their activity history as CSV or PDF.

### 5. Activity Details Modal
Click on an activity to see more detailed information about that specific action.

## Related Files

### Modified Files
1. **server/src/routes/settings.js**
   - Lines 73-80: Updated database query to filter by `actor.email` only
   - Lines 103-118: Updated file-based filtering logic

### Related Models
1. **server/src/models/AuditTrail.js** - AuditTrail schema definition

### Frontend Files
1. **client/src/pages/SettingsPage.jsx** - Displays the activity history
2. **client/src/services/settingsService.js** - API service for fetching activities

## Verification Checklist

After applying this fix, verify:
- [ ] User can see their own login activities
- [ ] User can see their own password changes
- [ ] User CANNOT see admin password reset activities
- [ ] User CANNOT see other users' activities in the same organization
- [ ] Activity History shows accurate timestamps
- [ ] Activity History shows appropriate status colors (success=green, error=red, etc.)
- [ ] No server errors in console
- [ ] API response time is acceptable (< 500ms)

## Conclusion

This fix ensures that the **Activity History** section in the Organization Settings page only displays activities performed **BY** the logged-in user, not organization-wide activities or admin actions. This provides better privacy, clearer user experience, and aligns with the principle of least privilege.

Users now have a clear, personal view of their own actions in the system, which is exactly what an "Activity History" feature should provide.
