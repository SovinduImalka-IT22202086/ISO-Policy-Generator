const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, '../data');

function safeReadJson(fp) {
	if (!fs.existsSync(fp)) return [];
	try { return JSON.parse(fs.readFileSync(fp, 'utf8') || '[]'); } catch (e) { return []; }
}

/**
 * Tenant guard middleware
 * - Determines the current organization for the request from (in order):
 *   1. req.headers['x-organization']
 *   2. req.user.organizationName (set by auth middleware)
 *   3. req.query.org or req.body.organizationName
 * - Tries to load a Mongoose Organization model (if present) and query it.
 * - Falls back to the file-backed `data/orgs.json` store when no model or DB is available.
 * - Attaches `req.organization` (object or null) and continues.
 */
module.exports = async function tenantGuard(req, res, next) {
	try {
		const fromHeader = req.headers['x-organization'] || req.headers['x-org'];
		const fromUser = req.user && (req.user.organizationName || req.user.org || req.user.organization);
		const fromQuery = req.query && (req.query.org || req.query.organization || req.query.organizationName);
		const fromBody = req.body && (req.body.organizationName || req.body.organization || req.body.org);

		const lookup = (fromHeader || fromUser || fromQuery || fromBody || '').toString().trim();

		// Try DB model first
		try {
			const OrgModel = require('../models/Organization');
			if (OrgModel) {
				let org = null;
				// Try by _id first
				try { org = await OrgModel.findById(lookup).lean(); } catch (e) { org = null; }
				if (!org && lookup) {
					org = await OrgModel.findOne({ $or: [{ organizationName: lookup }, { name: lookup }, { slug: lookup }, { id: lookup }, { email: lookup }] }).lean();
				}
				// If still not found, optionally pick the first org in DB
				if (!org) {
					const first = await OrgModel.findOne().lean();
					org = first || null;
				}
				req.organization = org || null;
				return next();
			}
		} catch (dbErr) {
			// no Organization model or DB error - fall through to file store
			// console.warn('tenantGuard: DB model not available or query failed', dbErr && dbErr.message);
		}

		// File-backed fallback
		try {
			const orgsPath = path.join(DATA_DIR, 'orgs.json');
			const arr = Array.isArray(safeReadJson(orgsPath)) ? safeReadJson(orgsPath) : [];
			let found = null;
			if (lookup) {
				found = arr.find(o => String(o.id) === String(lookup) || String(o._id) === String(lookup) || String(o.organizationName) === String(lookup) || String(o.name) === String(lookup));
			}
			if (!found) found = arr[0] || null; // pick first org in dev when nothing specified
			req.organization = found;
			return next();
		} catch (fileErr) {
			console.warn('tenantGuard: file-backed org lookup failed', fileErr && fileErr.message);
			req.organization = null;
			return next();
		}
	} catch (err) {
		console.error('tenantGuard unexpected error', err);
		req.organization = null;
		return next();
	}
};
