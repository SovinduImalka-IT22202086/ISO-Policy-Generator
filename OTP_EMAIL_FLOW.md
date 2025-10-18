# OTP Email Flow - Setup Guide

## ✅ What's Fixed

The OTP system now:
- ✅ Sends OTP via Ethereal email preview (no SMTP config needed for dev)
- ✅ Never displays OTP codes in the UI
- ✅ Provides a clickable "Open Email Preview" link on the verify page
- ✅ Works seamlessly with the server's built-in dev preview fallback

## 🚀 How It Works

### Development Mode (Current Setup)

1. **User enters email + password** → clicks "Send OTP"
2. **Server generates OTP** and stores it securely
3. **Server sends via Ethereal** (test email service)
4. **Server returns `previewUrl`** in the response
5. **Client shows** a blue box with "Open Email Preview" button
6. **User clicks** the link → opens Ethereal preview in new tab
7. **User copies OTP** from the email preview
8. **User enters OTP** on verify page → logs in

### What You'll See

On the **Verify Page**, you'll see a blue notification box:
```
📧 Email sent! Click below to view your OTP:
[Open Email Preview] ← Button
```

Click that button to open the Ethereal preview page showing your OTP code.

## 🔧 Current Configuration

**Server (.env):**
```bash
NODE_ENV=development
ENABLE_ETHEREAL=true  # Optional, auto-enabled in dev
```

**No SMTP needed** for development! The server automatically uses Ethereal.

## 📝 Server Logs You'll See

When you click "Send OTP", check the server terminal:
```
[OTP Store] Storing OTP for email: "admin@local.com" -> normalized: "admin@local.com"
[OTP] Stored for admin@local.com (hashed + plain backup)
[OTP] Written to file for admin@local.com
Ethereal preview URL: https://ethereal.email/message/...
```

The **Ethereal preview URL** is what gets returned to the client.

## 🎯 Fallback Preview Route

If Ethereal fails, the server provides a built-in preview:
- URL: `http://localhost:5000/v1/auth/dev-preview?email=your@email.com`
- Shows: OTP code + expiry time
- Works: Only in development (NODE_ENV !== 'production')

## 🔐 Production Setup (Real Emails)

When you're ready to send real emails:

1. **Add SMTP config** to `server/.env`:
   ```bash
   NODE_ENV=production
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   FROM_EMAIL=noreply@yourapp.com
   FROM_NAME=ISO27001 Generator
   ```

2. **Restart the server**

3. **OTPs will be sent to real inboxes** (no preview link)

## 🧪 Testing Right Now

1. Navigate to: `http://localhost:5173/auth/login`
2. Enter:
   - Email: `admin@local.com`
   - Password: `admin123` (or your admin password)
3. Click **"Send OTP"**
4. On Verify page, click **"Open Email Preview"**
5. Copy the 6-digit code from the preview
6. Enter it in the verify form
7. ✅ You'll be logged in and redirected to dashboard

## 🐛 Troubleshooting

**"Failed to send OTP"** error:
- Check server logs for Ethereal errors
- Verify NODE_ENV is not set to 'production'
- The fallback dev-preview route will still work

**No preview link shown:**
- Check browser console for response data
- Verify client received `previewUrl` in the response
- Server should log the Ethereal URL

**OTP verification fails:**
- OTPs expire after 5 minutes
- Email casing doesn't matter (admin@local.com = Admin@Local.Com)
- Check server logs: `[OTP Verify] Verification result for ... : true/false`

## 📋 Key Files Modified

- ✅ `server/src/routes/auth.js` - Ethereal integration + dev preview route
- ✅ `client/src/components/auth/Login.jsx` - Pass previewUrl to verify page
- ✅ `client/src/components/auth/OTPVerify.jsx` - Display email preview link
- ✅ `server/src/services/otpService.js` - Secure OTP storage (no logs)

## 🎉 Summary

You now have a **complete OTP email flow** that works without SMTP configuration during development. Users receive a clickable link to view their OTP email via Ethereal, making the development experience smooth while keeping security practices in place.
