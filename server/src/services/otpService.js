const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '..', 'data');
const OTPS_FILE = path.join(DATA_DIR, 'otps.json');

function ensureDataDir() { try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) {} }
function safeReadJson(fp) { try { if (!fs.existsSync(fp)) return []; const raw = fs.readFileSync(fp, 'utf8') || '[]'; return JSON.parse(raw || '[]'); } catch (e) { return []; } }

const inMemory = new Map();

exports.generate = () => Math.floor(100000 + Math.random()*900000).toString();

// Helper: normalize email consistently across all operations
function normalizeEmail(email) {
	const lower = String(email || '').toLowerCase().trim();
	// Handle admin alias
	if (lower === 'admin@local') return 'admin@local.com';
	return lower;
}

// Store OTP for an email (stores a bcrypt hash when possible). expiresAt is ms timestamp
exports.store = async function(email, code, expiresAt) {
	const normalized = normalizeEmail(email);
	console.log(`[OTP Store] Storing OTP for email: "${email}" -> normalized: "${normalized}"`);
	
	// Try DB model first - delete any existing OTP for this email before creating new one
	try {
		const OtpModel = require('../models/Otp');
		if (OtpModel && typeof OtpModel.deleteMany === 'function') {
			await OtpModel.deleteMany({ email: normalized });
		}
		if (OtpModel && typeof OtpModel.create === 'function') {
			const hash = await bcrypt.hash(String(code), 8).catch(() => null);
			await OtpModel.create({ email: normalized, codeHash: hash, codePlain: hash ? undefined : String(code), expiresAt: new Date(expiresAt) });
			console.log(`[OTP] Stored in DB for ${normalized}`);
		}
	} catch (e) {
		// fall back to in-memory
	}

	// In-memory fallback (and file write) - ALWAYS store here for reliability
	try {
		const salt = await bcrypt.genSalt(8);
		const hash = await bcrypt.hash(String(code), salt);
		inMemory.set(normalized, { hash, code: String(code), expiresAt });
		console.log(`[OTP] Stored in-memory for ${normalized} (hashed + plain backup)`);
	} catch (err) {
		inMemory.set(normalized, { code: String(code), expiresAt });
		console.log(`[OTP] Stored in-memory for ${normalized} (plain only, hash failed)`);
	}

	try {
		// Persist metadata only (do NOT store plaintext code on disk). Keep plain code only in-memory.
		ensureDataDir();
		const arr = Array.isArray(safeReadJson(OTPS_FILE)) ? safeReadJson(OTPS_FILE) : [];
		// remove existing for email
		const filtered = arr.filter(a => String(a.email).toLowerCase() !== normalized);
		// store only email and expiresAt (no code)
		filtered.unshift({ email: normalized, expiresAt });
		fs.writeFileSync(OTPS_FILE, JSON.stringify(filtered, null, 2), 'utf8');
		console.log(`[OTP] Written metadata to file for ${normalized}`);
	} catch (err) {
		console.warn(`[OTP] File write failed for ${normalized}:`, err.message);
	}
	return true;
};

// Expose in-memory OTP entry for development preview routes (do NOT expose in production)
exports.getInMemory = function(email) {
	const normalized = normalizeEmail(email);
	return inMemory.get(normalized) || null;
};

// Verify OTP: returns true if valid, false otherwise. Also deletes stored OTP on success.
function possibleEmails(email) {
	const normalized = normalizeEmail(email);
	// For admin, also check the alias
	if (normalized === 'admin@local.com') return [normalized, 'admin@local'];
	// For all other emails, just return the normalized version
	return [normalized];
}


exports.verify = async function(email, code) {
		const candidates = possibleEmails(email);
		const normalized = candidates[0];
	
	console.log(`[OTP Verify Service] Starting verification for: ${normalized}`);
	console.log(`[OTP Verify Service] Candidates: ${JSON.stringify(candidates)}`);
	console.log(`[OTP Verify Service] Code to verify: "${code}" (length: ${String(code).length})`);
	console.log(`[OTP Verify Service] In-memory keys: [${Array.from(inMemory.keys()).join(', ')}]`);
	
	// Try DB model first
	try {
		const OtpModel = require('../models/Otp');
		if (OtpModel && typeof OtpModel.findOne === 'function') {
			// Search across alias candidates to avoid mismatch
			const query = candidates.length > 1 ? { email: { $in: candidates } } : { email: normalized };
			const found = await OtpModel.findOne(query).lean();
			if (!found) return false;
			if (found.expiresAt && new Date(found.expiresAt).getTime() < Date.now()) {
				// expired - remove
				try { await OtpModel.deleteMany(query); } catch (e) {}
				return false;
			}
			let valid = false;
			try {
				if (found.codeHash) valid = await bcrypt.compare(String(code), String(found.codeHash));
				else if (found.codePlain) valid = String(code) === String(found.codePlain);
			} catch (e) { valid = false; }
					if (valid) {
						try { await OtpModel.deleteMany(query); } catch (e) {}
						return true;
					}
			return false;
		}
	} catch (e) {
		// fall back
	}

	// In-memory check
		// Try all candidate aliases in-memory
		let entry = inMemory.get(normalized);
		if (!entry && candidates.length > 1) {
			for (const e of candidates.slice(1)) {
				entry = inMemory.get(e);
				if (entry) break;
			}
		}
	if (entry) {
		console.log(`[OTP] In-memory entry found for ${normalized}, expires: ${new Date(entry.expiresAt).toISOString()}`);
		if (Date.now() > entry.expiresAt) { 
			console.log(`[OTP] Expired for ${normalized}`);
			inMemory.delete(normalized); 
			return false; 
		}
		let valid = false;
		try {
			// Try hash comparison first
			if (entry.hash) {
				valid = await bcrypt.compare(String(code), entry.hash);
				console.log(`[OTP] Hash compare for ${normalized}: ${valid}`);
			}
			// If hash didn't match or doesn't exist, try plain code
			if (!valid && entry.code) {
				valid = String(code).trim() === String(entry.code).trim();
				console.log(`[OTP] Plain compare for ${normalized}: ${valid}`);
			}
			
			if (valid) {
				console.log(`[OTP] Valid OTP for ${normalized}, removing from memory and file`);
				inMemory.delete(normalized);
				try {
					const arr = Array.isArray(safeReadJson(OTPS_FILE)) ? safeReadJson(OTPS_FILE) : [];
					const remaining = arr.filter(a => String(a.email).toLowerCase() !== normalized);
					fs.writeFileSync(OTPS_FILE, JSON.stringify(remaining, null, 2), 'utf8');
				} catch (e) { /* ignore */ }
				return true;
			}
		} catch (err) { 
			console.warn('[OTP] In-memory verify error:', err.message);
		}
		// If in-memory check didn't match, fall through to file check
		console.log(`[OTP] In-memory check failed for ${normalized}, trying file fallback`);
	}




	// File fallback
	try {
			const arr = Array.isArray(safeReadJson(OTPS_FILE)) ? safeReadJson(OTPS_FILE) : [];
			let found = arr.find(a => String(a.email).toLowerCase() === normalized);
			if (!found && candidates.length > 1) {
				for (const e of candidates.slice(1)) {
					found = arr.find(a => String(a.email).toLowerCase() === e);
					if (found) break;
				}
			}
		if (!found) {
			console.log(`[OTP] No file entry found for ${normalized}`);
			return false;
		}
		console.log(`[OTP] File entry found for ${normalized}, expires: ${found.expiresAt}`);
		if (found.expiresAt && Number(found.expiresAt) < Date.now()) {
			console.log(`[OTP] File entry expired for ${normalized}`);
			// remove
			const remaining = arr.filter(a => String(a.email).toLowerCase() !== normalized);
			fs.writeFileSync(OTPS_FILE, JSON.stringify(remaining, null, 2), 'utf8');
			return false;
		}
		const match = String(found.code).trim() === String(code).trim();
		console.log(`[OTP] File code compare for ${normalized}: ${match}`);
		if (match) {
			const remaining = arr.filter(a => String(a.email).toLowerCase() !== normalized);
			fs.writeFileSync(OTPS_FILE, JSON.stringify(remaining, null, 2), 'utf8');
			console.log(`[OTP] Valid file OTP for ${normalized}, removed from file`);
			return true;
		}
	} catch (err) {
		console.warn('[OTP] File verify error:', err.message);
	}

	console.log(`[OTP] Verification failed for ${normalized} - no valid OTP found`);
	return false;
};

// Cleanup helper: remove stale OTPs from DB/file/in-memory
exports.cleanup = async function() {
	try {
		const OtpModel = require('../models/Otp');
		if (OtpModel && typeof OtpModel.deleteMany === 'function') {
			await OtpModel.deleteMany({ expiresAt: { $lt: new Date() } });
		}
	} catch (e) {}
	try {
		const arr = Array.isArray(safeReadJson(OTPS_FILE)) ? safeReadJson(OTPS_FILE) : [];
		const remaining = arr.filter(a => !a.expiresAt || Number(a.expiresAt) > Date.now());
		fs.writeFileSync(OTPS_FILE, JSON.stringify(remaining, null, 2), 'utf8');
	} catch (e) {}
	// in-memory: remove expired
	try {
		for (const [k, v] of Array.from(inMemory.entries())) {
			if (v.expiresAt && v.expiresAt < Date.now()) inMemory.delete(k);
		}
	} catch (e) {}
};
