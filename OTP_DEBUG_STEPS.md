# OTP Debugging Steps

## What Changed:
- Added comprehensive logging to track OTP verification flow
- Server will now show exactly what's stored and what's being compared

## Test Steps:

1. **Open Server Terminal** (where `npm run dev` is running)
   - Watch for detailed logs

2. **Login Flow:**
   - Go to http://localhost:5173/auth/login
   - Enter email: `ztech@ztech.com` (or any email)
   - Enter password (if required)
   - Click "Send OTP"

3. **Check Server Logs** - You should see:
   ```
   [OTP Start Public] Sending OTP via Ethereal to: ztech@ztech.com
   [Ethereal] Creating test account for email preview...
   [Ethereal] Sending email to: ztech@ztech.com
   [Ethereal] Email sent successfully!
   [Ethereal] Preview URL: https://ethereal.email/message/...
   [OTP Store] Storing OTP for email: "ztech@ztech.com" -> normalized: "ztech@ztech.com"
   [OTP] Stored for ztech@ztech.com (hashed + plain backup)
   [OTP] Written metadata to file for ztech@ztech.com
   [OTP Start Public] OTP stored successfully for verification
   ```

4. **Get OTP from Ethereal:**
   - Click "Open Email Preview" button
   - Copy the 6-digit code (e.g., 716360)

5. **Enter OTP:**
   - Paste the code into the verification form
   - Click "Verify"

6. **Check Verification Logs** - You should see:
   ```
   [OTP Verify] ========================================
   [OTP Verify] Received email: "ztech@ztech.com"
   [OTP Verify] Normalized to: "ztech@ztech.com"
   [OTP Verify] Code received: "716360" (length: 6)
   [OTP Verify Service] Starting verification for: ztech@ztech.com
   [OTP Verify Service] In-memory keys: [ztech@ztech.com]
   [OTP] In-memory entry found for ztech@ztech.com
   [OTP] Hash compare for ztech@ztech.com: true
   [OTP] Valid OTP for ztech@ztech.com, removing from memory
   [OTP Verify] *** FINAL RESULT for ztech@ztech.com: VALID ✓ ***
   ```

## If It Still Fails:

Look for these specific log lines to identify the issue:

### Issue 1: No in-memory entry
```
[OTP Verify Service] In-memory keys: []
```
**Solution:** OTP wasn't stored. Check if store() completed successfully.

### Issue 2: Wrong email normalization
```
[OTP Verify Service] In-memory keys: [admin@local.com]
[OTP Verify] Normalized to: "ztech@ztech.com"
```
**Solution:** Email mismatch. Storage and verification using different emails.

### Issue 3: Hash comparison fails
```
[OTP] Hash compare for ztech@ztech.com: false
[OTP] Plain compare for ztech@ztech.com: false
```
**Solution:** Code mismatch. Check if correct code is being entered.

### Issue 4: Expired OTP
```
[OTP] Expired for ztech@ztech.com
```
**Solution:** OTP expired (5 min limit). Request a new OTP.

## Expected Success Flow:
✅ Send OTP → Ethereal link → Copy code → Enter code → Login success

## Share Server Logs:
If still failing, copy the full server logs from "Send OTP" through "Verify" and share them.
