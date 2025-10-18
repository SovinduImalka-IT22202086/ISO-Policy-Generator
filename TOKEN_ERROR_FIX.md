# 🔧 "Invalid or Expired Token" Error - Quick Fix Guide

## 🐛 Problem
When loading the Settings page, you see multiple "Invalid or expired token" error popups.

## ✅ Quick Solution (3 Steps)

### Step 1: Restart Backend Server
The backend needs to be restarted to load the environment variables properly.

```powershell
# In the terminal running the backend server
# Press Ctrl+C to stop it
# Then restart:
cd C:\Users\User\Desktop\Web\iso27001-policy-generator\server
npm run dev
```

**Look for this message:**
```
[Auth Middleware] JWT_SECRET configured: YES
Server listening on port 5000
```

✅ If you see "JWT_SECRET configured: YES" → Good!  
❌ If you see "NO (using dev tokens)" → Check your .env file

---

### Step 2: Logout and Clear Old Token

The token stored in your browser is likely expired or was generated before the server fix. You need to get a fresh token.

**Option A: Use Logout Button**
1. Click "Logout" in the application
2. This will clear your old token

**Option B: Manual Clear (if logout doesn't work)**
1. Open Browser Console (F12)
2. Go to **Application** tab
3. Click **Local Storage** → `http://localhost:5173`
4. Delete these keys:
   - `accessToken`
   - `refreshToken`
   - `user`
5. Or click "Clear All" button

---

### Step 3: Login Again

1. Go to login page: `http://localhost:5173/auth/login`
2. Enter your email and password
3. Complete OTP verification
4. After successful login, try accessing Settings page again

**The new token will be valid and work correctly!**

---

## 🔍 Why This Happens

### Root Cause
When the server starts without proper environment variable loading, it generates tokens without JWT_SECRET, causing this issue:

```
Old Flow (Broken):
User logs in → Server has no JWT_SECRET → Creates dev token
                                             ↓
                                   Dev token doesn't validate properly
                                             ↓
                                   Settings page: "Invalid or expired token" ❌

New Flow (Fixed):
User logs in → Server has JWT_SECRET → Creates proper JWT token
                                             ↓
                                   JWT token validates correctly
                                             ↓
                                   Settings page: Loads successfully ✅
```

### Why Restart + Re-login Is Required
1. **Server needs restart** → To load JWT_SECRET from .env
2. **User needs new token** → Old tokens were generated without proper JWT_SECRET
3. **Fresh login** → New token will be properly signed and verified

---

## 🎯 Expected Behavior After Fix

### Before (Broken):
```
1. Open Settings Page
   ↓
2. Shows "Invalid or expired token" (multiple times)
   ↓
3. Account Information: "No account details available"
   ↓
4. Activity History: Empty or error
```

### After (Fixed):
```
1. Open Settings Page
   ↓
2. Loading indicators appear briefly
   ↓
3. Account Information: Shows your email, name, organization ✅
   ↓
4. Activity History: Shows your recent actions ✅
   ↓
5. Password Change: Works correctly ✅
```

---

## 🔧 Technical Details

### What Was Fixed

**File: `server/src/index.js`**
```javascript
// Added at the top:
require('dotenv').config();
```

**File: `client/src/pages/SettingsPage.jsx`**
- Added 401 error handling
- Automatic redirect to login on token expiration
- Clear error messages

**File: `client/src/services/settingsService.js`**
- Added response interceptor for 401 errors
- Better error logging

### Token Validation Flow

**Request:**
```
Browser → GET /v1/settings/account
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Server Validates:**
```javascript
1. Extract token from Authorization header
2. Check if JWT_SECRET is configured
3. Verify token signature: jwt.verify(token, JWT_SECRET)
4. Decode user data from token
5. If valid → Process request ✅
6. If invalid → Return 401 Unauthorized ❌
```

**Client Handles 401:**
```javascript
1. Catch 401 error
2. Show "Session expired" message
3. Clear localStorage (remove old token)
4. Redirect to login page
5. User gets fresh token after login
```

---

## 🧪 Testing Checklist

After completing the 3 steps above:

- [ ] Backend server shows "JWT_SECRET configured: YES"
- [ ] Old tokens cleared from localStorage
- [ ] Successfully logged in with new credentials
- [ ] Settings page loads without errors
- [ ] Account information displays correctly
- [ ] Activity history loads
- [ ] Password change form works
- [ ] No "Invalid or expired token" errors

---

## 🚨 If Still Having Issues

### Issue: Still getting "Invalid or expired token" after restart

**Check:**
1. Did you restart the backend server?
2. Did you clear localStorage?
3. Did you login again after clearing?

**Solution:**
```powershell
# 1. Stop backend (Ctrl+C in terminal)
# 2. Start fresh:
cd C:\Users\User\Desktop\Web\iso27001-policy-generator\server
npm run dev

# 3. Check logs show:
# [Auth Middleware] JWT_SECRET configured: YES

# 4. In browser (F12 Console):
localStorage.clear()

# 5. Refresh page and login again
```

---

### Issue: "JWT_SECRET configured: NO" in logs

**Cause:** `.env` file not found or JWT_SECRET not set

**Solution:**
```powershell
cd C:\Users\User\Desktop\Web\iso27001-policy-generator\server

# Check if .env exists:
Test-Path .env

# If False, create it:
@"
JWT_SECRET=change-me-to-something-secure
MONGODB_URI=mongodb://localhost:27017/iso27001
PORT=5000
"@ | Out-File -FilePath .env -Encoding utf8

# Restart server
npm run dev
```

---

### Issue: Frontend shows "Network Error"

**Cause:** Backend not running

**Solution:**
```powershell
# Make sure both servers are running:

# Terminal 1 - Backend:
cd C:\Users\User\Desktop\Web\iso27001-policy-generator\server
npm run dev

# Terminal 2 - Frontend:
cd C:\Users\User\Desktop\Web\iso27001-policy-generator\client
npm run dev
```

---

## 📝 Summary

**Problem:** Old token generated without JWT_SECRET  
**Solution:** Restart server + Clear token + Login again  
**Result:** Fresh JWT token that validates correctly ✅

**3 Simple Steps:**
1. 🔄 Restart backend server
2. 🗑️ Clear localStorage (or logout)
3. 🔑 Login again

**Then:** Settings page will work perfectly! 🎉

---

## 📚 Related Files

- [PASSWORD_CHANGE_FIX.md](./PASSWORD_CHANGE_FIX.md) - Original fix documentation
- [ORGANIZATION_SETTINGS_DOCUMENTATION.md](./ORGANIZATION_SETTINGS_DOCUMENTATION.md) - Full feature docs
- [SETTINGS_QUICK_START.md](./SETTINGS_QUICK_START.md) - Testing guide

---

**Status:** ✅ Solution documented  
**Action Required:** Restart server + Re-login  
**Estimated Time:** 2 minutes
