const fs = require('fs');
const path = require('path');
const { recordAudit } = require('../utils/audit');

const DATA_DIR = path.join(__dirname, '..', 'data');
const TPL_FILE = path.join(DATA_DIR, 'templates.json');

function ensureDataDir() {
	try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) { }
}

function readTemplates() {
	try {
		if (!fs.existsSync(TPL_FILE)) return [];
		const raw = fs.readFileSync(TPL_FILE, 'utf8') || '[]';
		const arr = JSON.parse(raw || '[]');
		return Array.isArray(arr) ? arr : [];
	} catch (err) {
		console.error('Failed to read templates file', err.message);
		return [];
	}
}

function writeTemplates(arr) {
	try {
		fs.writeFileSync(TPL_FILE, JSON.stringify(arr, null, 2), 'utf8');
		return true;
	} catch (err) {
		console.error('Failed to write templates file', err.message);
		return false;
	}
}

// List templates
exports.list = async (req, res) => {
	try {
		const templates = readTemplates();
		return res.json({ success: true, data: templates });
	} catch (err) {
		return res.status(500).json({ success: false, message: 'Failed to read templates' });
	}
};

// Get template by id
exports.getById = async (req, res) => {
	try {
		const id = req.params.id;
		const templates = readTemplates();
		const found = templates.find(t => t.id === id || String(t.id) === String(id));
		if (!found) return res.status(404).json({ success: false, message: 'Template not found' });
		return res.json({ success: true, data: found });
	} catch (err) {
		return res.status(500).json({ success: false, message: 'Failed to get template' });
	}
};

// Create template
exports.create = async (req, res) => {
	const actor = { email: req.user?.email || req.body?.requestedBy || 'system' };
	try {
		const payload = req.body || {};
		ensureDataDir();
		const templates = readTemplates();
		const id = payload.id || (payload.title ? payload.title.toLowerCase().replace(/[^a-z0-9]+/g,'_') : `tpl_${Date.now()}`);
		const tpl = { id, title: payload.title || 'Untitled', content: payload.content || '', control: payload.control || '', version: payload.version || 'v1', usage: payload.usage || 0 };
		templates.unshift(tpl);
		writeTemplates(templates);
		await recordAudit({ actor, action: 'template.create', entity: id, status: 'success', details: tpl.title });
		return res.status(201).json({ success: true, data: tpl });
	} catch (err) {
		await recordAudit({ actor, action: 'template.create', status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ success: false, message: 'Failed to create template' });
	}
};

// Update template
exports.update = async (req, res) => {
	const actor = { email: req.user?.email || 'system' };
	try {
		const id = req.params.id;
		const updates = req.body || {};
		const templates = readTemplates();
		const idx = templates.findIndex(t => t.id === id || String(t.id) === String(id));
		if (idx === -1) return res.status(404).json({ success: false, message: 'Template not found' });
		templates[idx] = { ...templates[idx], ...updates };
		writeTemplates(templates);
		await recordAudit({ actor, action: 'template.update', entity: id, status: 'success', details: JSON.stringify(updates) });
		return res.json({ success: true, data: templates[idx] });
	} catch (err) {
		await recordAudit({ actor, action: 'template.update', entity: req.params.id, status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ success: false, message: 'Failed to update template' });
	}
};

// Delete template
exports.delete = async (req, res) => {
	const actor = { email: req.user?.email || 'system' };
	try {
		const id = req.params.id;
		let templates = readTemplates();
		const idx = templates.findIndex(t => t.id === id || String(t.id) === String(id));
		if (idx === -1) return res.status(404).json({ success: false, message: 'Template not found' });
		const removed = templates.splice(idx, 1)[0];
		writeTemplates(templates);
		await recordAudit({ actor, action: 'template.delete', entity: id, status: 'success', details: removed.title || '' });
		return res.json({ success: true });
	} catch (err) {
		await recordAudit({ actor, action: 'template.delete', entity: req.params.id, status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ success: false, message: 'Failed to delete template' });
	}
};
