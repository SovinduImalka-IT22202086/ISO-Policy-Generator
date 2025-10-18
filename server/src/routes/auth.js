const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const otpService = require('../services/otpService');
const { authenticate, setDevToken, signToken, signRefreshToken } = require('../middleware/auth');

// Simple in-memory store: email -> { hash, expiresAt }
const otpStore = new Map();
const bcrypt = require('bcryptjs');

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT;
const SMTP_USER = process.env.SMTP_USER || process.env.EMAIL_USER || process.env.SMTP_USERNAME;
const SMTP_PASS = process.env.SMTP_PASS;
const EMAIL_FROM = process.env.FROM_EMAIL || process.env.EMAIL_FROM || 'no-reply@local';
const JWT_SECRET = process.env.JWT_SECRET || null;

// Helper: normalize email consistently across all auth operations
function normalizeEmail(email) {
	const lower = String(email || '').toLowerCase().trim();
	// Handle admin alias
	if (lower === 'admin@local') return 'admin@local.com';
	return lower;
}

function isDevPreviewAllowed() {
	// Allow dev preview when ENABLE_ETHEREAL is set to true or when not in production
	try {
		const env = String(process.env.NODE_ENV || '').toLowerCase();
		if (String(process.env.ENABLE_ETHEREAL || '').toLowerCase() === 'true') return true;
		return env !== 'production';
	} catch (e) {
		return true;
	}
}

// File-backed users store helpers (fall back when DB is not available)
const DATA_DIR = path.resolve(__dirname, '../data');
const OTPS_FILE = path.join(DATA_DIR, 'otps.json');
function safeReadJson(fp, fallback = []) {
	try {
		if (!fs.existsSync(fp)) return fallback;
		const raw = fs.readFileSync(fp, 'utf8') || '';
		const parsed = JSON.parse(raw || '[]');
		return Array.isArray(parsed) ? parsed : fallback;
	} catch (_) {
		return fallback;
	}
}
function findUserByEmailFile(email) {
	const usersPath = path.join(DATA_DIR, 'users.json');
	const arr = safeReadJson(usersPath, []);
	const normalized = normalizeEmail(email);
	let u = arr.find(x => normalizeEmail(x.email) === normalized);
	if (!u && normalized === 'admin@local.com') {
		// dev convenience: also check the admin@local alias
		u = arr.find(x => normalizeEmail(x.email) === 'admin@local');
	}
	return u || null;
}

async function trySendEmail(to, code) {
	const text = `Your verification code is: ${code}\nThis code expires in 10 minutes.`;

	// If SMTP is configured, use it
	if (SMTP_HOST && SMTP_USER) {
		const transporter = nodemailer.createTransport({
			host: SMTP_HOST,
			port: SMTP_PORT ? Number(SMTP_PORT) : 587,
			secure: false,
			auth: {
				user: SMTP_USER,
				pass: SMTP_PASS,
			},
			opts: { from: EMAIL_FROM }
		});

		// Verify connection/auth before sending to surface Gmail errors early
		try {
			await transporter.verify();
		} catch (verifyErr) {
			console.error('SMTP verify failed:', verifyErr && verifyErr.message ? verifyErr.message : verifyErr);
			return { sent: false, error: verifyErr && verifyErr.message ? verifyErr.message : String(verifyErr) };
		}

		const info = await transporter.sendMail({ from: EMAIL_FROM, to, subject: 'Your verification code', text });
		console.log('SMTP send info:', info && info.messageId ? info.messageId : info);
		return { sent: true };
	}

	// No SMTP configured: use Ethereal for development previews
	if (String(process.env.NODE_ENV || '').toLowerCase() !== 'production') {
		try {
			console.log('[Ethereal] Creating test account for email preview...');
			const testAccount = await nodemailer.createTestAccount();
			const transporter = nodemailer.createTransport({
				host: testAccount.smtp.host,
				port: testAccount.smtp.port,
				secure: testAccount.smtp.secure,
				auth: {
					user: testAccount.user,
					pass: testAccount.pass,
				},
			});

			console.log('[Ethereal] Sending email to:', to);
			const info = await transporter.sendMail({ 
				from: EMAIL_FROM, 
				to, 
				subject: 'Your verification code', 
				text,
				html: `<p>Your verification code is: <strong>${code}</strong></p><p>This code expires in 10 minutes.</p>`
			});
			
			const previewUrl = nodemailer.getTestMessageUrl(info);
			console.log('[Ethereal] Email sent successfully!');
			console.log('[Ethereal] Preview URL:', previewUrl);
			return { sent: true, previewUrl };
		} catch (err) {
			console.error('[Ethereal] Send error:', err && err.message ? err.message : err);
			// Still return fallback preview URL even if Ethereal fails
			return { sent: false, error: 'Ethereal send failed' };
		}
	}

	// Production mode without SMTP
	return { sent: false, error: 'SMTP not configured' };
}

// POST /auth/otp/start
// POST /auth/refresh - exchange a refresh token for a new access token
router.post('/refresh', async (req, res) => {
	try {
		const { refreshToken } = req.body || {};
		if (!refreshToken) return res.status(400).json({ message: 'Missing refresh token' });
		if (!JWT_SECRET) {
			return res.status(501).json({ message: 'Refresh not available in dev-token mode' });
		}
		const jwt = require('jsonwebtoken');
		let payload;
		try {
			payload = jwt.verify(String(refreshToken), JWT_SECRET);
		} catch (err) {
			return res.status(401).json({ message: 'Invalid refresh token' });
		}
		if (!payload || payload.type !== 'refresh' || !payload.user) {
			return res.status(401).json({ message: 'Invalid refresh token' });
		}
		const user = payload.user;
		const accessToken = signToken(user, '2h');
		return res.json({ accessToken });
	} catch (err) {
		return res.status(500).json({ message: 'Failed to refresh token' });
	}
});

router.post('/otp/start', async (req, res) => {
	const { email, password } = req.body || {};
	if (!email) return res.status(400).json({ message: 'Email is required' });

	// Enforce admin-only flow
	const normalized = normalizeEmail(email);
	const allowedAdmin = (process.env.ADMIN_EMAILS || 'admin@local.com').split(',').map(e => normalizeEmail(e));
	if (!allowedAdmin.includes(normalized)) {
		return res.status(403).json({ success: false, message: 'Admin login is restricted' });
	}

	// Always require password for admin login
	if (!password) return res.status(401).json({ message: 'Password is required' });

	// Validate password: DB-first, then file fallback
	let passwordValidated = false;
	let UserModel = null;
	try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
	
	if (UserModel) {
		try {
			const found = await UserModel.findOne({ email: normalized }).lean();
			if (found && found.password) {
				const matched = await bcrypt.compare(String(password), String(found.password));
				if (!matched) return res.status(401).json({ message: 'Incorrect password. Please try again.' });
				passwordValidated = true;
			}
		} catch (err) {
			console.warn('User lookup failed during otp/start admin flow', err.message);
		}
	}

	// File-backed fallback validation
	if (!passwordValidated) {
		const fileUser = findUserByEmailFile(normalized);
		if (fileUser && fileUser.password) {
			const matched = await bcrypt.compare(String(password), String(fileUser.password));
			if (!matched) return res.status(401).json({ message: 'Incorrect password. Please try again.' });
			passwordValidated = true;
		} else if (fileUser) {
			// File user exists but has no password - require password to be set first
			return res.status(401).json({ message: 'Password is required. Please reset your password first.' });
		} else {
			// No user found in file or DB
			return res.status(401).json({ message: 'User not found. Please check your email.' });
		}
	}
	
	// Generate OTP
	const code = otpService.generate();
	const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

	// Try to send email with OTP via Ethereal
	let result = { sent: false };
	try {
		console.log('[OTP Start] Sending OTP via Ethereal to:', normalized);
		result = await trySendEmail(normalized, code);
		console.log('[OTP Start] Ethereal result:', result.sent ? 'SUCCESS' : 'FAILED', result.previewUrl ? `(Preview: ${result.previewUrl})` : '');
	} catch (err) {
		console.error('[OTP Start] sendEmail error:', err && err.message ? err.message : err);
		result = { sent: false, error: err && err.message ? err.message : String(err) };
	}
	
	// Store OTP for verification (must complete before responding)
	if (result && result.sent) {
		try {
			await otpService.store(normalized, code, expiresAt);
			console.log('[OTP Start] OTP stored successfully for verification');
		} catch (err) {
			console.error('[OTP Start] Failed to store OTP:', err.message);
			return res.status(500).json({ success: false, message: 'Failed to prepare OTP verification' });
		}
	}
	
	// If email sent successfully, return preview URL (or dev-preview fallback when allowed)
	if (result && result.sent) {
		if (result.previewUrl) {
			console.log('[OTP Start] Returning preview URL to client');
			return res.json({ success: true, previewUrl: result.previewUrl });
		}
		if (isDevPreviewAllowed()) {
			const protocol = req.protocol || 'http';
			const host = req.get('host') || 'localhost:5000';
			const previewUrl = `${protocol}://${host}/v1/auth/dev-preview?email=${encodeURIComponent(normalized)}`;
			console.log('[OTP Start] Email sent but no previewUrl; returning internal dev preview:', previewUrl);
			return res.json({ success: true, previewUrl });
		}
		return res.json({ success: true });
	}
	
	// Dev fallback: provide internal preview URL without exposing OTP in JSON
	if (isDevPreviewAllowed()) {
		const protocol = req.protocol || 'http';
		const host = req.get('host') || 'localhost:5000';
		const previewUrl = `${protocol}://${host}/v1/auth/dev-preview?email=${encodeURIComponent(normalized)}`;
		console.log('[OTP Start] Ethereal failed, using dev fallback preview:', previewUrl);
		return res.json({ success: true, previewUrl });
	}
	
	// Production: require SMTP
	console.error('[OTP Start] Failed to send email in production mode without SMTP');
	return res.status(500).json({ success: false, message: 'Failed to send OTP. Please try again.' });
});

// POST /auth/signup
router.post('/signup', async (req, res) => {
	const { organizationName, contactPersonName, email, jobTitle, password } = req.body || {};
	if (!email) return res.status(400).json({ message: 'Email is required' });
	if (!contactPersonName) return res.status(400).json({ message: 'Contact person name is required' });

	const normalized = normalizeEmail(email);

	// Basic validation
	const errors = {};
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) errors.email = 'Invalid email address';
	if (!String(contactPersonName).trim()) errors.name = 'Full name is required';
	if (Object.keys(errors).length) return res.status(422).json({ message: 'Validation failed', errors });

	// Create the user in DB
	let UserModel = null;
	try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
	if (!UserModel) return res.status(500).json({ message: 'User model not available' });

	try {
		// Check for existing user
		const existing = await UserModel.findOne({ email: normalized }).lean();
		if (existing) return res.status(409).json({ message: 'A user with that email already exists', errors: { email: 'Email already in use' } });

		// Hash password if provided
		let hashed = undefined;
		if (password) {
			try {
				const salt = await bcrypt.genSalt(8);
				hashed = await bcrypt.hash(String(password), salt);
			} catch (err) {
				// ignore hashing errors and save plain (not ideal) — prefer to require password hashing success
				hashed = String(password);
			}
		}

		const created = await UserModel.create({
			email: normalized,
			name: contactPersonName,
			organizationName: organizationName || undefined,
			jobTitle: jobTitle || undefined,
			password: hashed,
			roles: ['user'],
			status: 'active'
		});

		// After creating user, send OTP using same flow as start-public
		const code = otpService.generate();
		const expiresAt = Date.now() + 5 * 60 * 1000;
		try { await otpService.store(normalized, code, expiresAt); } catch (err) { try { const salt = await bcrypt.genSalt(8); const hash = await bcrypt.hash(String(code), salt); otpStore.set(normalized, { hash, expiresAt }); } catch (e) { otpStore.set(normalized, { code, expiresAt }); } }

			let result = { sent: false };
		try {
			result = await trySendEmail(email, code);
		} catch (err) {
			console.error('signup sendEmail error:', err && err.message ? err.message : err);
			result = { sent: false, error: err && err.message ? err.message : String(err) };
		}
			const returnedUser = { email: created.email, name: created.name, organizationName: created.organizationName };
			if (result && result.sent) {
				if (result.previewUrl) return res.json({ success: true, user: returnedUser, previewUrl: result.previewUrl });
				return res.json({ success: true, user: returnedUser });
			}
			if (String(process.env.NODE_ENV || '').toLowerCase() !== 'production') {
				const protocol = req.protocol || 'http';
				const host = req.get('host') || 'localhost:5000';
				const previewUrl = `${protocol}://${host}/v1/auth/dev-preview?email=${encodeURIComponent(email)}`;
				return res.json({ success: true, user: returnedUser, previewUrl });
			}
			return res.status(500).json({ success: false, message: 'Email not sent. Please configure SMTP on the server.' });
	} catch (err) {
		console.error('signup error:', err && err.message ? err.message : err);
		return res.status(500).json({ message: 'Failed to create user' });
	}
});

// Public OTP start - allows non-admin users to request OTPs for normal user dashboard login
router.post('/otp/start-public', async (req, res) => {
	const { email, password } = req.body || {};
	if (!email) return res.status(400).json({ message: 'Email is required' });

	const normalized = normalizeEmail(email);
	const adminEmails = (process.env.ADMIN_EMAILS || 'admin@local.com').split(',').map(e => normalizeEmail(e));
	const isAdminLogin = adminEmails.includes(normalized);

	// Validate password: DB-first, then file fallback
	let passwordValidated = false;
	let userFound = false;
	let UserModel = null;
	try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
	
	if (UserModel) {
		try {
			const found = await UserModel.findOne({ email: normalized }).lean();
			if (found) {
				userFound = true;
				if (found.password) {
					if (!password) return res.status(401).json({ message: 'Password is required' });
					const matched = await bcrypt.compare(String(password), String(found.password));
					if (!matched) return res.status(401).json({ message: 'Incorrect password. Please try again.' });
					passwordValidated = true;
				}
			}
		} catch (err) {
			console.warn('User lookup failed during otp/start-public', err.message);
		}
	}

	// File-backed fallback validation
	if (!passwordValidated) {
		const fileUser = findUserByEmailFile(normalized);
		if (fileUser) {
			userFound = true;
			if (fileUser.password) {
				if (!password) return res.status(401).json({ message: 'Password is required' });
				const matched = await bcrypt.compare(String(password), String(fileUser.password));
				if (!matched) return res.status(401).json({ message: 'Incorrect password. Please try again.' });
				passwordValidated = true;
			}
		}
	}

	// For admin logins, always require password
	if (isAdminLogin && !passwordValidated) {
		if (!password) return res.status(401).json({ message: 'Password is required' });
		if (userFound) return res.status(401).json({ message: 'Password is required. Please reset your password first.' });
		return res.status(401).json({ message: 'User not found. Please check your email.' });
	}
	
	// Generate OTP
	const code = otpService.generate();
	const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

	// Try to send email with OTP via Ethereal
	let result = { sent: false };
	try {
		console.log('[OTP Start Public] Sending OTP via Ethereal to:', normalized);
		result = await trySendEmail(normalized, code);
		console.log('[OTP Start Public] Ethereal result:', result.sent ? 'SUCCESS' : 'FAILED', result.previewUrl ? `(Preview: ${result.previewUrl})` : '');
	} catch (err) {
		console.error('[OTP Start Public] sendEmail error:', err && err.message ? err.message : err);
		result = { sent: false, error: err && err.message ? err.message : String(err) };
	}
	
	// Store OTP for verification (must complete before responding)
	if (result && result.sent) {
		try {
			await otpService.store(normalized, code, expiresAt);
			console.log('[OTP Start Public] OTP stored successfully for verification');
		} catch (err) {
			console.error('[OTP Start Public] Failed to store OTP:', err.message);
			return res.status(500).json({ success: false, message: 'Failed to prepare OTP verification' });
		}
	}

	// If email sent successfully, return preview URL (or dev-preview fallback when allowed)
	if (result && result.sent) {
		if (result.previewUrl) {
			console.log('[OTP Start Public] Returning preview URL to client');
			return res.json({ success: true, previewUrl: result.previewUrl });
		}
		if (isDevPreviewAllowed()) {
			const protocol = req.protocol || 'http';
			const host = req.get('host') || 'localhost:5000';
			const previewUrl = `${protocol}://${host}/v1/auth/dev-preview?email=${encodeURIComponent(normalized)}`;
			console.log('[OTP Start Public] Email sent but no previewUrl; returning internal dev preview:', previewUrl);
			return res.json({ success: true, previewUrl });
		}
		return res.json({ success: true });
	}

	// Dev fallback: provide internal preview URL without exposing OTP in JSON
	if (isDevPreviewAllowed()) {
		const protocol = req.protocol || 'http';
		const host = req.get('host') || 'localhost:5000';
		const previewUrl = `${protocol}://${host}/v1/auth/dev-preview?email=${encodeURIComponent(normalized)}`;
		console.log('[OTP Start Public] Ethereal failed, using dev fallback preview:', previewUrl);
		return res.json({ success: true, previewUrl });
	}

	// Production: require SMTP
	console.error('[OTP Start Public] Failed to send email in production mode without SMTP');
	return res.status(500).json({ success: false, message: 'Failed to send OTP. Please try again.' });
});

// POST /auth/otp/verify
router.post('/otp/verify', async (req, res) => {
	const { email, code } = req.body || {};
	if (!email || !code) return res.status(400).json({ message: 'Email and code are required' });

	const normalized = normalizeEmail(email);
	console.log(`[OTP Verify] ========================================`);
	console.log(`[OTP Verify] Received email: "${email}"`);
	console.log(`[OTP Verify] Normalized to: "${normalized}"`);
	console.log(`[OTP Verify] Code received: "${code}" (length: ${String(code).length})`);
	console.log(`[OTP Verify] Code trimmed: "${String(code).trim()}" (length: ${String(code).trim().length})`);
	
	let valid = false;
	try {
		valid = await otpService.verify(normalized, String(code).trim());
		console.log(`[OTP Verify] *** FINAL RESULT for ${normalized}: ${valid ? 'VALID ✓' : 'INVALID ✗'} ***`);
	} catch (err) {
		console.error(`[OTP Verify] Error during verification:`, err);
		valid = false;
	}
	console.log(`[OTP Verify] ========================================`);
	
	if (!valid) return res.status(400).json({ message: 'Invalid or expired OTP' });
	// Try to detect user and role from database (if available)
	let UserModel = null;
	try {
		UserModel = require('../models/User');
	} catch (err) {
		UserModel = null;
	}

	let role = 'viewer';
	let userName = 'User';
	let organizationName = undefined;
	if (UserModel) {
		try {
			const found = await UserModel.findOne({ email: normalized }).lean();
					if (found) {
						// roles array may contain 'admin' or 'owner'
						const roles = Array.isArray(found.roles) ? found.roles.map(r => String(r).toLowerCase()) : [];
						if (roles.includes('admin') || roles.includes('owner')) {
							role = 'admin';
							userName = found.name || 'Administrator';
							// include org name when available
							organizationName = found.organizationName || undefined;
						} else {
							role = 'viewer';
							userName = found.name || (found.email || 'User');
							organizationName = found.organizationName || undefined;
						}
					}
		} catch (err) {
			console.warn('User lookup failed, falling back to env-based admin detection');
		}
	}

	// If DB did not mark user as admin, fallback to ADMIN_EMAILS env list
	if (role !== 'admin') {
		const adminEmails = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',').map(e => e.trim().toLowerCase()) : ['admin@local.com'];
		if (adminEmails.includes(normalized)) {
			role = 'admin';
			userName = 'Administrator';
		}
	}

	const user = { name: userName, email: normalized, role, organizationName };

	// If JWT secret is configured, issue access and refresh tokens
	if (JWT_SECRET) {
		try {
			const accessToken = signToken({ name: user.name, email: user.email, role: user.role }, '2h');
			const refreshToken = signRefreshToken({ name: user.name, email: user.email, role: user.role }, '14d');
			if (accessToken && refreshToken) {
				return res.json({ user, accessToken, refreshToken });
			}
		} catch (err) {
			// ignore and fall back to dev tokens
		}
	}

		// Dev fallback: return admin sentinel token only for admin; otherwise return a viewer dev token
		if (role === 'admin') {
			// ensure mapping exists for admin-token to resolve /auth/me when JWT is not configured
			try { setDevToken('admin-token', user); } catch (e) {}
			const devRefresh = `dev-refresh-${Date.now()}`;
			return res.json({ user, accessToken: 'admin-token', refreshToken: devRefresh });
		}
		const devToken = `dev-access-${Date.now()}`;
		const devRefresh = `dev-refresh-${Date.now()}`;
		try { setDevToken(devToken, user); } catch (e) {}
		return res.json({ user, accessToken: devToken, refreshToken: devRefresh });
});

	// GET /auth/me - return current authenticated user (uses authenticate middleware)
	router.get('/me', authenticate, async (req, res) => {
		try {
			const userFromToken = req.user || {};
			// try to enhance with DB info
			let UserModel = null;
			try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
			let found = null;
			if (UserModel && userFromToken.email) {
				try { found = await UserModel.findOne({ email: String(userFromToken.email).toLowerCase() }).lean(); } catch (e) { found = null; }
			}

			const out = {
				name: userFromToken.name || (found && found.name) || 'User',
				email: userFromToken.email || (found && found.email) || null,
				role: userFromToken.role || (found && (found.roles || [])[0]) || 'viewer',
				organizationName: (found && found.organizationName) || undefined,
			};
			return res.json({ user: out });
		} catch (err) {
			return res.status(500).json({ message: 'Failed to fetch user profile' });
		}
	});

module.exports = router;
// Development-only: return an HTML page to preview the latest OTP for the given email
	if (isDevPreviewAllowed()) {
	router.get('/dev-preview', async (req, res) => {
		try {
			const qEmail = String(req.query.email || '').toLowerCase();
			if (!qEmail) return res.status(400).send('Missing email');
			const norm = qEmail === 'admin@local' ? 'admin@local.com' : qEmail;
			// Prefer in-memory entry (contains the plaintext code) for previewing OTP in development
			let inMemoryEntry = null;
			try { inMemoryEntry = otpService.getInMemory(norm); } catch (e) { inMemoryEntry = null; }
			let code = '(not found)';
			let expires = 'unknown';
			if (inMemoryEntry) {
				code = inMemoryEntry.code ? String(inMemoryEntry.code) : '(not found)';
				expires = inMemoryEntry.expiresAt ? new Date(Number(inMemoryEntry.expiresAt)).toISOString() : 'unknown';
			} else {
				let data = [];
				try {
					if (fs.existsSync(OTPS_FILE)) {
						const raw = fs.readFileSync(OTPS_FILE, 'utf8') || '[]';
						data = JSON.parse(raw || '[]');
					}
				} catch (_) { data = []; }
				const found = Array.isArray(data) ? data.find(x => String(x.email || '').toLowerCase() === norm) : null;
				expires = found && found.expiresAt ? new Date(Number(found.expiresAt)).toISOString() : expires;
			}
			const html = `<!doctype html>
			<html><head><meta charset="utf-8"><title>Dev OTP Preview</title>
			<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;padding:24px;color:#111} .box{border:1px solid #e5e7eb;border-radius:8px;padding:16px;background:#fff} code{font-size:28px;font-weight:700;letter-spacing:4px}</style>
			</head><body>
			<h1>OTP Email Preview (Development)</h1>
			<div class="box">
				<p>To: <strong>${norm}</strong></p>
				<p>Your verification code is:</p>
				<p><code>${code}</code></p>
				<p style="color:#6b7280">Expires at: ${expires}</p>
			</div>
			</body></html>`;
			res.setHeader('Content-Type', 'text/html; charset=utf-8');
			return res.status(200).send(html);
		} catch (err) {
			return res.status(500).send('Failed to render preview');
		}
	});
}

