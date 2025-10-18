const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { recordAudit } = require('../utils/audit');

const DATA_DIR = path.join(__dirname, '..', 'data');
const RECS_FILE = path.join(DATA_DIR, 'recommendations.json');

function ensureDataDir() {
	try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) { /* ignore */ }
}

function readStore() {
	try {
		if (!fs.existsSync(RECS_FILE)) return [];
		const raw = fs.readFileSync(RECS_FILE, 'utf8') || '[]';
		const arr = JSON.parse(raw || '[]');
		return Array.isArray(arr) ? arr : [];
	} catch (err) {
		console.error('Failed to read recommendations store:', err.message);
		return [];
	}
}

function writeStore(arr) {
	try {
		fs.writeFileSync(RECS_FILE, JSON.stringify(arr, null, 2), 'utf8');
		return true;
	} catch (err) {
		console.error('Failed to write recommendations store:', err.message);
		return false;
	}
}

// Load available templates
function loadTemplates() {
	try {
		const fs = require('fs');
		const path = require('path');
		const templatePath = path.join(__dirname, '..', 'data', 'templates.json');
		if (!fs.existsSync(templatePath)) return [];
		const data = fs.readFileSync(templatePath, 'utf8');
		return JSON.parse(data || '[]');
	} catch (err) {
		console.error('Failed to load templates:', err.message);
		return [];
	}
}

// Map ML policy names to actual templates
function mapMLPolicyToTemplate(mlPolicy, templates) {
	if (!mlPolicy) return null;
	const str = String(mlPolicy || '');
	// Try control-number mapping first (e.g., A.5.1)
	const controlMatch = str.match(/A\.\d+(?:\.\d+)?/);
	const byControl = (controlId) => templates.find(t => t.control && (t.control === controlId || t.control.startsWith(controlId + '.')));
	if (controlMatch) {
		const controlNumber = controlMatch[0];
		const found = byControl(controlNumber);
		if (found) return found;
	}

	// Fallback: fuzzy title match
	const norm = (s) => String(s || '').toLowerCase().replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
	const mlNorm = norm(str);
	// Prefer longest title match
	let best = null;
	let bestScore = 0;
	for (const t of templates) {
		const title = norm(t.title);
		if (!title) continue;
		// simple containment score
		if (mlNorm.includes(title) || title.includes(mlNorm)) {
			const score = Math.min(title.length, mlNorm.length);
			if (score > bestScore) { best = t; bestScore = score; }
		}
	}
	return best || null;
}

// Simple rule-based generator (keeps parity with client fallback)
function generateRuleBased(orgProfile = {}, assessment = {}) {
	const templates = loadTemplates();
	const recs = [];
	
	// Always recommend Information Security Policy (base requirement)
	// Prefer an A.5.* template or an uploaded IS policy by name
	const ispTemplate = templates.find(t => (t.control && t.control.startsWith('A.5')) || (t.title || '').toLowerCase().includes('information security policy'));
	if (ispTemplate) {
		recs.push({ 
			control_id: ispTemplate.control, 
			control: ispTemplate.title, 
			score: 0.95, 
			priority: 'high',
			template_id: ispTemplate.id 
		});
	}
	
	// Industry-specific recommendations
	if ((orgProfile.industry || '').toLowerCase().includes('health')) {
		const classTemplate = templates.find(t => t.control && (t.control.startsWith('A.8.2') || t.title.toLowerCase().includes('classification')));
		if (classTemplate) {
			recs.push({ 
				control_id: classTemplate.control, 
				control: classTemplate.title, 
				score: 0.92, 
				priority: 'high',
				template_id: classTemplate.id 
			});
		}
	}
	
	// Access management recommendations
	if (assessment && (assessment.access_management === 'no' || assessment.access_management === 'partial' || 
	    assessment.mfa === 'no' || assessment.mfa === 'partial')) {
		const accessTemplate = templates.find(t => t.control && (t.control.startsWith('A.9') || t.title.toLowerCase().includes('access')));
		if (accessTemplate) {
			recs.push({ 
				control_id: accessTemplate.control, 
				control: accessTemplate.title, 
				score: 0.82, 
				priority: 'medium',
				template_id: accessTemplate.id 
			});
		}
	}
	
	// Backup recommendations
	if (assessment && (assessment.backups === 'no' || assessment.backups === 'partial')) {
		const backupTemplate = templates.find(t => (t.control && t.control.startsWith('A.8.3')) || (t.title || '').toLowerCase().includes('backup'));
		if (backupTemplate) {
			recs.push({ 
				control_id: backupTemplate.control, 
				control: backupTemplate.title, 
				score: 0.85, 
				priority: 'high',
				template_id: backupTemplate.id 
			});
		}
	}
	
	// Incident response recommendations
	if (assessment && (assessment.incident_response === 'no' || assessment.incident_response === 'partial')) {
		const incidentTemplate = templates.find(t => (t.control && t.control.startsWith('A.5.33')) || (t.title || '').toLowerCase().includes('incident'));
		if (incidentTemplate) {
			recs.push({ 
				control_id: incidentTemplate.control, 
				control: incidentTemplate.title, 
				score: 0.88, 
				priority: 'high',
				template_id: incidentTemplate.id 
			});
		}
	}
	
	// Logging recommendations
	if (assessment && (assessment.logs === 'no' || assessment.logs === 'partial' || 
		assessment.logging === 'no' || assessment.logging === 'partial')) {
		const logTemplate = templates.find(t => (t.control && t.control.startsWith('A.8.4')) || (t.title || '').toLowerCase().includes('log'));
		if (logTemplate) {
			recs.push({ 
				control_id: logTemplate.control, 
				control: logTemplate.title, 
				score: 0.78, 
				priority: 'medium',
				template_id: logTemplate.id 
			});
		}
	}
	
	// Add all remaining templates with lower priority if we have less than 5 recommendations
	if (recs.length < 5) {
		templates.forEach(t => {
			if (t.control && !recs.find(r => r.control_id === t.control)) {
				recs.push({
					control_id: t.control,
					control: t.title,
					score: 0.65,
					priority: 'low',
					template_id: t.id
				});
			}
		});
	}
	
	// dedupe by control_id
	const unique = recs.reduce((acc, cur) => {
		if (!acc.find(r => r.control_id === cur.control_id)) acc.push(cur);
		return acc;
	}, []);
	return unique.sort((a,b) => (b.score||0) - (a.score||0));
}

// Call ML service for predictions
async function getMLRecommendations(orgProfile = {}, assessment = {}) {
	try {
		const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
		
		// Map assessment answers to ML input format
		const mlInput = {
			industry: orgProfile.industry || 'software',
			size: orgProfile.sizeBand || orgProfile.size || '11-50',
			data_types: assessment.dataTypes || assessment.data_types || ['PII'],
			mfa: assessment.mfa || assessment.access_management || 'No',
			encryption: assessment.encryption || assessment.encryption_at_rest || 'No',
			logs: assessment.logs || assessment.logging || 'No',
			vulnerability_scans: assessment.vulnerability_scans || assessment.vuln_scans || 'No',
			cloud_stack: assessment.cloud_stack || false,
			on_prem: assessment.on_prem || true,
			regulations: assessment.regulations || [],
			data_transfer: assessment.data_transfer || false,
			third_party_vendors: assessment.third_party_vendors || false
		};

		const response = await axios.post(`${ML_SERVICE_URL}/predict`, mlInput, {
			timeout: 5000,
			headers: { 'Content-Type': 'application/json' }
		});

		return response.data.recommendations || [];
	} catch (err) {
		console.warn('ML service unavailable, using rule-based only:', err.message);
		return [];
	}
}

// Combine ML and rule-based recommendations
function combineRecommendations(mlRecs = [], ruleRecs = []) {
	const templates = loadTemplates();
	const combined = {};

	// Add rule-based recommendations (already mapped to templates)
	ruleRecs.forEach(rec => {
		combined[rec.control_id] = {
			control_id: rec.control_id,
			control: rec.control,
			score: rec.score || 0.5,
			priority: rec.priority || 'medium',
			source: 'rule-based',
			template_id: rec.template_id
		};
	});

	// Add or enhance with ML recommendations
	mlRecs.forEach(rec => {
		const mlPolicy = rec.policy || rec.control_id;
		const confidence = rec.confidence || rec.score || 0.5;
		
		// Map ML policy to actual template
		const template = mapMLPolicyToTemplate(mlPolicy, templates);
		
		if (template) {
			const controlId = template.control;
			
			if (combined[controlId]) {
				// Boost score if both systems recommend it
				combined[controlId].score = Math.min(0.99, (combined[controlId].score + confidence) / 2 * 1.2);
				combined[controlId].source = 'hybrid';
			} else {
				combined[controlId] = {
					control_id: controlId,
					control: template.title,
					score: confidence,
					priority: confidence > 0.8 ? 'high' : confidence > 0.5 ? 'medium' : 'low',
					source: 'ml-based',
					template_id: template.id
				};
			}
		} else {
			console.warn(`No template found for ML policy: ${mlPolicy}`);
		}
	});

	// Convert to array and sort by score
	return Object.values(combined).sort((a, b) => (b.score || 0) - (a.score || 0));
}

// POST /run - generate and persist recommendations
exports.run = async (req, res) => {
	const actor = { email: req.user?.email || req.body?.requestedBy || 'system' };
	try {
		const { org_id, response_id, org_profile, assessment } = req.body || {};
		
		// Get recommendations from both ML and rule-based systems
		const [mlRecs, ruleRecs] = await Promise.all([
			getMLRecommendations(org_profile || {}, assessment || {}),
			Promise.resolve(generateRuleBased(org_profile || {}, assessment || {}))
		]);
		
		// Combine recommendations
		const recommendations = combineRecommendations(mlRecs, ruleRecs);

		const entry = {
			id: `rec_${Date.now()}`,
			org_id: org_id || null,
			response_id: response_id || null,
			recommendations,
			createdAt: new Date().toISOString()
		};

		// Try DB model first
		try {
			let RecModel = null;
			try { RecModel = require('../models/Recommendation'); } catch (e) { RecModel = null; }
			if (RecModel && typeof RecModel.create === 'function') {
				await RecModel.create(entry);
				await recordAudit({ actor, action: 'recommendations.run', entity: entry.id, status: 'success', details: `n=${recommendations.length}` });
				return res.status(200).json({ success: true, data: entry });
			}
		} catch (dbErr) {
			console.warn('recommendations.run db write failed, falling back to file store', dbErr && dbErr.message);
		}

		ensureDataDir();
		const store = readStore();
		store.unshift(entry);
		// cap history
		if (store.length > 5000) store.splice(5000);
		writeStore(store);

		await recordAudit({ actor, action: 'recommendations.run', entity: entry.id, status: 'success', details: `n=${recommendations.length}` });
		return res.status(200).json({ success: true, data: entry });
	} catch (err) {
		await recordAudit({ actor, action: 'recommendations.run', status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ success: false, message: err.message || 'Failed to run recommendations' });
	}
};

// GET /latest - return latest recommendations (optionally filtered by org_id or response_id query)
exports.latest = async (req, res) => {
	try {
		const { org_id, response_id } = req.query || {};
		// Try DB first
		try {
			let RecModel = null;
			try { RecModel = require('../models/Recommendation'); } catch (e) { RecModel = null; }
			if (RecModel && typeof RecModel.find === 'function') {
				let query = {};
				if (response_id) query.response_id = response_id;
				if (org_id) query.org_id = org_id;
				const found = await RecModel.findOne(query).sort({ createdAt: -1 }).lean();
				return res.json({ success: true, data: found || null });
			}
		} catch (dbErr) {
			console.warn('recommendations.latest db read failed, falling back to file', dbErr && dbErr.message);
		}

		const store = readStore();
		let found = null;
		if (response_id) found = store.find(s => s.response_id === response_id || s.id === response_id);
		if (!found && org_id) found = store.find(s => s.org_id === org_id);
		if (!found) found = store[0] || null;
		return res.json({ success: true, data: found });
	} catch (err) {
		console.error('Failed to read latest recommendations', err.message);
		return res.status(500).json({ success: false, message: 'Failed to read recommendations' });
	}
};

// GET / - list recent recommendations
exports.list = async (req, res) => {
	try {
		const limit = Math.min(parseInt(req.query.limit || '20'), 200);
		try {
			let RecModel = null;
			try { RecModel = require('../models/Recommendation'); } catch (e) { RecModel = null; }
			if (RecModel && typeof RecModel.find === 'function') {
				const list = await RecModel.find().sort({ createdAt: -1 }).limit(limit).lean();
				return res.json({ success: true, data: list });
			}
		} catch (dbErr) {
			console.warn('recommendations.list db read failed, falling back to file', dbErr && dbErr.message);
		}

		const store = readStore();
		return res.json({ success: true, data: store.slice(0, limit) });
	} catch (err) {
		console.error('Failed to list recommendations', err.message);
		return res.status(500).json({ success: false, message: 'Failed to list recommendations' });
	}
};
