const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// Storage file (simple file-based persistence for dev)
const DATA_DIR = path.join(__dirname, '..', 'data');
const ORG_FILE = path.join(DATA_DIR, 'orgs.json');
const ACTIVITY_FILE = path.join(DATA_DIR, 'activity.json');

// ensure data dir exists
try {
	fs.mkdirSync(DATA_DIR, { recursive: true });
} catch (err) {
	console.error('Failed to create data directory', err);
}

// load stores from disk (fallback to empty arrays)
let orgStore = [];
let activityStore = [];
let assessmentStore = [];
try {
	if (fs.existsSync(ORG_FILE)) {
		const raw = fs.readFileSync(ORG_FILE, 'utf8');
		orgStore = JSON.parse(raw || '[]');
	}
} catch (err) {
	console.error('Failed to read org store file:', err);
	orgStore = [];
}

try {
	if (fs.existsSync(ACTIVITY_FILE)) {
		const raw = fs.readFileSync(ACTIVITY_FILE, 'utf8');
		activityStore = JSON.parse(raw || '[]');
	}
} catch (err) {
	console.error('Failed to read activity store file:', err);
	activityStore = [];
}

// load assessments
const ASSESS_FILE = path.join(DATA_DIR, 'assessments.json');
try {
	if (fs.existsSync(ASSESS_FILE)) {
		const raw = fs.readFileSync(ASSESS_FILE, 'utf8');
		assessmentStore = JSON.parse(raw || '[]');
	}
} catch (err) {
	console.error('Failed to read assessment store file:', err);
	assessmentStore = [];
}

function persistStores() {
	try {
		fs.writeFileSync(ORG_FILE, JSON.stringify(orgStore, null, 2), 'utf8');
	} catch (err) {
		console.error('Failed to write org store file:', err);
	}
	try {
		fs.writeFileSync(ACTIVITY_FILE, JSON.stringify(activityStore, null, 2), 'utf8');
	} catch (err) {
		console.error('Failed to write activity store file:', err);
	}
	try {
		fs.writeFileSync(ASSESS_FILE, JSON.stringify(assessmentStore, null, 2), 'utf8');
	} catch (err) {
		console.error('Failed to write assessment store file:', err);
	}
}

// POST / - create organization
router.post('/', async (req, res) => {
	const data = req.body || {};
	if (!data.organizationName && !data.companyName && !data.name) {
		return res.status(400).json({ message: 'Organization name is required' });
	}

	const orgPayload = {
		organizationName: data.organizationName || data.companyName || data.name,
		name: data.name || undefined,
		industry: data.industry || undefined,
		size: data.size || undefined,
		contactEmail: data.contactEmail || data.email || undefined,
		contactPersonName: data.contactPersonName || undefined,
		phone: data.phone || undefined,
		meta: data.meta || {}
	};

	// Try DB model first
	try {
		let OrgModel = null;
		try { OrgModel = require('../models/Organization'); } catch (e) { OrgModel = null; }
		if (OrgModel && typeof OrgModel.create === 'function') {
			const created = await OrgModel.create({ ...orgPayload, createdAt: new Date() });
			// record activity to file-backed activity store as well for visibility
			activityStore.unshift({ action: 'Organization created', time: new Date().toISOString(), status: 'success', details: created.organizationName || created.name });
			persistStores();
			return res.status(201).json(created);
		}
	} catch (dbErr) {
		console.warn('Org create DB failed, falling back to file store', dbErr && dbErr.message);
	}

	// File-backed fallback (existing behavior)
	try {
		const stored = {
			id: (orgStore.length + 1).toString(),
			organizationName: orgPayload.organizationName,
			...data,
			createdAt: new Date().toISOString()
		};

		orgStore.push(stored);
		// record activity
		activityStore.unshift({ action: 'Organization created', time: new Date().toISOString(), status: 'success', details: stored.organizationName });
		// persist
		persistStores();
		return res.status(201).json(stored);
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
});

// GET / - get current organization profile
router.get('/', async (req, res) => {
	try {
		// Try DB model first
		let OrgModel = null;
		try { OrgModel = require('../models/Organization'); } catch (e) { OrgModel = null; }
		
		if (OrgModel && typeof OrgModel.findOne === 'function') {
			// In a real app, we'd filter by authenticated user's organization
			// For now, get the most recent org
			const found = await OrgModel.findOne().sort({ createdAt: -1 }).lean();
			if (found) {
				return res.json({ 
					success: true, 
					profile: {
						organizationName: found.organizationName || found.name,
						industry: found.industry,
						companySize: found.size,
						contactEmail: found.contactEmail,
						contactPersonName: found.contactPersonName,
						phone: found.phone,
						...found
					}
				});
			}
		}
	} catch (dbErr) {
		console.warn('Org get DB failed, falling back to file store', dbErr && dbErr.message);
	}

	// File-backed fallback - return most recent org
	if (orgStore.length > 0) {
		const recent = orgStore[orgStore.length - 1]; // get last created
		return res.json({ 
			success: true, 
			profile: {
				organizationName: recent.organizationName || recent.companyName || recent.name,
				industry: recent.industry,
				companySize: recent.size || recent.companySize,
				contactEmail: recent.contactEmail || recent.email,
				contactPersonName: recent.contactPersonName,
				phone: recent.phone,
				...recent
			}
		});
	}

	// No organization found
	return res.status(404).json({ 
		success: false, 
		message: 'No organization profile found' 
	});
});

// GET /stats - return organization statistics for the current org (no auth required for dev)
router.get('/stats', async (req, res) => {
	try {
		let org = null;
		
		// Try DB model first
		let OrgModel = null;
		try { OrgModel = require('../models/Organization'); } catch (e) { OrgModel = null; }
		
		if (OrgModel && typeof OrgModel.findOne === 'function') {
			org = await OrgModel.findOne().sort({ createdAt: -1 }).lean();
		}
		
		// Fallback to file store
		if (!org && orgStore.length > 0) {
			org = orgStore[orgStore.length - 1];
		}
		
		// Calculate profile completion percentage (required fields only)
		let profileCompletion = '0%';
		if (org) {
			// Only check the required organization profile fields
			const requiredFields = ['organizationName', 'industry', 'size'];
			
			let completedFields = 0;
			
			// Check each required field
			requiredFields.forEach(field => {
				let value = org[field];
				// Handle 'size' vs 'companySize' field name variation
				if (field === 'size' && !value) {
					value = org.companySize;
				}
				if (value && value.toString().trim() !== '') {
					completedFields++;
				}
			});
			
			// Calculate percentage - if all required fields are complete, show 100%
			const percentage = Math.round((completedFields / requiredFields.length) * 100);
			profileCompletion = `${percentage}%`;
		}
		
		// Count generated policies from documents store
		let policiesGenerated = 0;
		try {
			const DOCS_FILE = path.join(DATA_DIR, 'documents.json');
			if (fs.existsSync(DOCS_FILE)) {
				const raw = fs.readFileSync(DOCS_FILE, 'utf8');
				const documents = JSON.parse(raw || '[]');
				policiesGenerated = documents.length;
			}
		} catch (err) {
			console.warn('Failed to count generated policies:', err.message);
		}
		
		// Calculate pending actions dynamically
		let pendingActions = 0;
		if (!org) pendingActions += 1; // Complete profile
		if (assessmentStore.length === 0) pendingActions += 1; // Take assessment
		if (policiesGenerated === 0) pendingActions += 1; // Generate policies
		
		const stats = {
			profileCompletion,
			policiesGenerated,
			pendingActions,
			complianceScore: org ? 'N/A' : 'N/A',
			totalOrgs: orgStore.length
		};
		res.json({ success: true, data: stats });
	} catch (err) {
		console.error('Error getting stats:', err);
		res.status(500).json({ success: false, message: 'Failed to get stats' });
	}
});

// GET /activity - recent activity for the organization
router.get('/activity', (req, res) => {
	const limit = Math.min(parseInt(req.query.limit) || 10, 100);
	res.json({ success: true, data: activityStore.slice(0, limit) });
});

module.exports = router;

// --- Assessment response endpoints ---
// POST /v1/responses - store assessment responses
router.post('/responses', (req, res) => {
	const body = req.body || {};
	const answers = body.answers || {};
	const questionnaire_id = body.questionnaire_id || 'q_v1';

	const stored = {
		id: (assessmentStore.length + 1).toString(),
		response_id: `r_${Date.now()}`,
		questionnaire_id,
		answers,
		createdAt: new Date().toISOString()
	};

	assessmentStore.push(stored);
	activityStore.unshift({ action: 'Assessment submitted', time: new Date().toISOString(), status: 'success', details: stored.response_id });
	persistStores();

	return res.status(201).json(stored);
});

// GET /v1/responses/:id - retrieve a stored response
router.get('/responses/:id', (req, res) => {
	const id = req.params.id;
	const found = assessmentStore.find(a => a.response_id === id || a.id === id);
	if (!found) return res.status(404).json({ success: false, message: 'Response not found' });
	return res.json({ success: true, data: found });
});
