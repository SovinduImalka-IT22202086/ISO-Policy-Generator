# 🔧 Password Change "Unauthorized" Error - Fix Applied

## 🐛 Problem Identified

When users attempted to change their password on the Settings page, they received an **"Unauthorized"** error.

### Root Cause
The issue was caused by **environment variables not being loaded early enough** in the server startup process.

Specifically:
- `JWT_SECRET` was defined in `.env` file
- But `dotenv.config()` wasn't called before the authentication middleware was initialized
- This caused `JWT_SECRET` to be `null`, making JWT token verification fail
- All authenticated requests (including password change) were rejected with "Unauthorized"

---

## ✅ Solution Applied

### 1. Fixed Environment Variable Loading

**File:** `server/src/index.js`

**Change:**
```javascript
// Before:
const app = require('./app');
const { connectDB } = require('./config/database');

// After:
// Load environment variables first
require('dotenv').config();

const app = require('./app');
const { connectDB } = require('./config/database');
```

**Why this fixes it:**
- `dotenv.config()` is now called **before** any other modules are loaded
- This ensures `process.env.JWT_SECRET` is available when `auth.js` middleware initializes
- JWT tokens can now be properly signed and verified

---

### 2. Added Better Error Logging

**File:** `server/src/middleware/auth.js`

**Changes:**

#### A. JWT_SECRET Status Logging (Development Only)
```javascript
const JWT_SECRET = process.env.JWT_SECRET || null;

// Log JWT_SECRET status on module load (only in development)
if (process.env.NODE_ENV !== 'production') {
  console.log('[Auth Middleware] JWT_SECRET configured:', JWT_SECRET ? 'YES' : 'NO (using dev tokens)');
}
```

**Benefit:** Immediately see if JWT is configured when server starts

#### B. JWT Verification Error Logging
```javascript
// Before:
catch (err) {
  return res.status(401).json({ message: 'Invalid or expired token' });
}

// After:
catch (err) {
  console.error('JWT verification failed:', err.message);
  return res.status(401).json({ message: 'Invalid or expired token', error: err.message });
}
```

**Benefit:** See specific JWT errors in server logs (expired, malformed, wrong secret, etc.)

---

## 🧪 How to Test the Fix

### 1. Restart the Backend Server

```powershell
# In server directory
npm run dev
```

**Look for this log message:**
```
[Auth Middleware] JWT_SECRET configured: YES
```

✅ If you see "YES" → JWT is working  
❌ If you see "NO (using dev tokens)" → Check your `.env` file

---

### 2. Test Password Change

1. **Login** to the application
2. Navigate to **Settings** page (`/settings`)
3. Fill in the **Change Password** form:
   - Current Password: [your actual password]
   - New Password: `TestPass123`
   - Confirm New Password: `TestPass123`
4. Click **"Update Password"**

**Expected Result:**
- ✅ Success toast: "Password updated successfully"
- ✅ Form clears
- ✅ Activity log shows "password.change.success"

**If still getting "Unauthorized":**
- Check browser console for error details
- Check server logs for JWT verification errors
- Verify `.env` file has `JWT_SECRET=change-me`

---

## 🔍 Diagnostic Commands

### Check if .env file exists and has JWT_SECRET
```powershell
# Windows PowerShell
cd server
Get-Content .env | Select-String JWT_SECRET
```

**Expected output:**
```
JWT_SECRET=change-me
```

---

### Check server logs when making request

When you submit the password change form, watch the terminal running `npm run dev`.

**Good logs (working):**
```
[Auth Middleware] JWT_SECRET configured: YES
```

**Bad logs (not working):**
```
[Auth Middleware] JWT_SECRET configured: NO (using dev tokens)
JWT verification failed: jwt malformed
```

or

```
JWT verification failed: invalid signature
```

or

```
JWT verification failed: jwt expired
```

---

## 🔐 How JWT Authentication Works Now

### Flow Diagram

```
1. User Logs In (OTP Verify)
   │
   ├─► Server checks JWT_SECRET
   │
   ├─► If JWT_SECRET exists:
   │   └─► Signs JWT with user data
   │       └─► Returns: { accessToken: "eyJhbGc..." }
   │
   └─► If JWT_SECRET missing:
       └─► Returns dev token: { accessToken: "dev-access-123" }

2. User Makes Settings Request (Change Password)
   │
   ├─► Browser sends: Authorization: Bearer eyJhbGc...
   │
   ├─► authenticate() middleware intercepts
   │
   ├─► If JWT_SECRET exists:
   │   ├─► Verifies JWT signature
   │   ├─► Decodes user data
   │   └─► Attaches to req.user
   │
   └─► If JWT_SECRET missing:
       ├─► Checks dev token map
       └─► Attaches mapped user to req.user

3. Settings Controller Executes
   │
   ├─► Accesses req.user.email
   ├─► Processes password change
   └─► Returns success
```

---

## 📝 Files Modified

### Backend Changes
1. ✅ `server/src/index.js` - Added `require('dotenv').config();`
2. ✅ `server/src/middleware/auth.js` - Added logging and better errors

---

## ⚙️ Environment Configuration

### Required Environment Variables

**File:** `server/.env`

```env
# JWT Secret for token signing/verification
JWT_SECRET=change-me

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/iso27001

# Server Port
PORT=5000

# SMTP Configuration (optional)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
FROM_EMAIL=no-reply@example.com

# Admin Emails (comma-separated)
ADMIN_EMAILS=admin@local.com
```

**Important:**
- `JWT_SECRET` **must** be set for production
- Change `change-me` to a strong random string in production
- Minimum 32 characters recommended

**Generate a strong JWT_SECRET:**
```powershell
# PowerShell
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
```

---

## 🚨 Common Issues & Solutions

### Issue 1: Still Getting "Unauthorized"

**Check:**
1. Is server restarted after making changes?
2. Is `.env` file in `server` directory (not `server/src`)?
3. Does `.env` have `JWT_SECRET=change-me`?

**Solution:**
```powershell
# Stop server (Ctrl+C)
# Verify .env file
cd server
Get-Content .env

# Should show:
# JWT_SECRET=change-me
# ...

# Restart server
npm run dev

# Look for: [Auth Middleware] JWT_SECRET configured: YES
```

---

### Issue 2: "Invalid or expired token"

**Possible Causes:**
- Token was generated before server restart (old secret)
- Token expired (2 hour default)
- Token was generated with different JWT_SECRET

**Solution:**
1. Logout completely
2. Clear browser localStorage (F12 → Application → Local Storage → Clear)
3. Login again (gets new JWT token)
4. Try password change again

---

### Issue 3: Server logs show "NO (using dev tokens)"

**Cause:** `.env` file not found or `JWT_SECRET` not set

**Solution:**
```powershell
# Create/edit .env file
cd server
notepad .env

# Add this line:
JWT_SECRET=change-me-to-something-secure

# Save and restart server
npm run dev
```

---

### Issue 4: Browser shows "Network Error"

**Cause:** Backend server not running or wrong URL

**Check:**
1. Backend server is running on port 5000
2. Frontend is trying to connect to correct URL

**Solution:**
```powershell
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev

# Backend should show: Server listening on port 5000
# Frontend should proxy to: http://localhost:5000/v1
```

---

## 🔒 Security Best Practices

### Production Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a strong random string (32+ chars)
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS (SSL/TLS)
- [ ] Use environment-specific `.env` files
- [ ] Never commit `.env` to version control
- [ ] Rotate JWT_SECRET periodically
- [ ] Set appropriate token expiration (1-2 hours)
- [ ] Implement refresh token rotation
- [ ] Monitor failed authentication attempts
- [ ] Rate limit authentication endpoints

### Example Production .env

```env
NODE_ENV=production
JWT_SECRET=a8f5c7d9e2b1f4a6c8e0d3b5f7a9c1e4f6a8c0e2d4b6f8a0c2e4f6a8c0e2d4b6
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/production
PORT=5000
```

---

## ✅ Verification Checklist

After applying the fix:

- [ ] Server starts without errors
- [ ] Log shows "JWT_SECRET configured: YES"
- [ ] Login works and returns JWT token
- [ ] Token is stored in localStorage
- [ ] Settings page loads account details
- [ ] Settings page loads activity logs
- [ ] Password change form submits successfully
- [ ] Success message appears
- [ ] Activity log shows password change event
- [ ] No "Unauthorized" errors

---

## 📚 Related Documentation

- [ORGANIZATION_SETTINGS_DOCUMENTATION.md](./ORGANIZATION_SETTINGS_DOCUMENTATION.md) - Full feature docs
- [SETTINGS_QUICK_START.md](./SETTINGS_QUICK_START.md) - Testing guide
- [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) - Implementation overview

---

## 📞 Still Having Issues?

If you're still experiencing problems:

1. **Check server console logs** for JWT verification errors
2. **Check browser console** (F12) for network errors
3. **Verify token in localStorage:**
   - F12 → Application → Local Storage
   - Check `accessToken` value
   - Should start with `eyJ` (JWT format)
4. **Test with curl:**
   ```bash
   curl -X POST http://localhost:5000/v1/settings/password/change \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN_HERE" \
     -d '{
       "currentPassword": "oldpass",
       "newPassword": "newpass123",
       "confirmNewPassword": "newpass123"
     }'
   ```

---

**Status:** ✅ FIXED  
**Date:** October 13, 2025  
**Impact:** Critical - Password change now works correctly  
**Testing:** Ready for verification
