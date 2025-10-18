const fs = require('fs');
const path = require('path');
let AuditTrail = null;
try { AuditTrail = require('../models/AuditTrail'); } catch (e) { AuditTrail = null; }

const DATA_DIR = path.join(__dirname, '..', 'data');
const LOG_FILE = path.join(DATA_DIR, 'logs.json');

function ensureDataDir() { try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) {} }
function safeReadJson(fp) { try { if (!fs.existsSync(fp)) return []; const raw = fs.readFileSync(fp, 'utf8') || '[]'; return JSON.parse(raw || '[]'); } catch (e) { return []; } }
function writeJson(fp, arr) { try { fs.writeFileSync(fp, JSON.stringify(arr, null, 2), 'utf8'); return true; } catch (e) { return false; } }

async function persistLog(entry) {
	// Try DB model first
	if (AuditTrail && typeof AuditTrail.create === 'function') {
		try {
			await AuditTrail.create({ timestamp: new Date(), actor: entry.actor || {}, action: entry.level ? `log.${entry.level}` : 'log', entity: entry.entity || null, status: entry.level || 'info', details: entry.message || '' });
			return true;
		} catch (e) {
			// fall through to file
		}
	}

	// File fallback
	try {
		ensureDataDir();
		const arr = Array.isArray(safeReadJson(LOG_FILE)) ? safeReadJson(LOG_FILE) : [];
		arr.unshift(entry);
		// cap
		if (arr.length > 5000) arr.splice(5000);
		writeJson(LOG_FILE, arr);
		return true;
	} catch (e) {
		return false;
	}
}

function formatMessage(args) {
	return args.map(a => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ');
}

async function log(level, ...args) {
	const message = formatMessage(args);
	const entry = { timestamp: new Date().toISOString(), level, message };
	// Console output
	if (level === 'error') console.error(message); else if (level === 'warn') console.warn(message); else console.log(message);
	// Persist asynchronously (don't block)
	persistLog({ ...entry, level });
}

exports.log = (...args) => log('info', ...args);
exports.info = (...args) => log('info', ...args);
exports.warn = (...args) => log('warn', ...args);
exports.error = (...args) => log('error', ...args);

// Return recent logs (DB-first then file fallback)
exports.getRecent = async function(limit = 100) {
	if (AuditTrail && typeof AuditTrail.find === 'function') {
		try {
			const docs = await AuditTrail.find({ action: { $regex: '^log\\.' } }).sort({ timestamp: -1 }).limit(Number(limit) || 100).lean();
			return docs.map(d => ({ timestamp: d.timestamp, level: d.status, message: d.details }));
		} catch (e) {
			// fall through
		}
	}
	const arr = Array.isArray(safeReadJson(LOG_FILE)) ? safeReadJson(LOG_FILE) : [];
	return arr.slice(0, Number(limit) || 100);
};

exports.persistLog = persistLog;
