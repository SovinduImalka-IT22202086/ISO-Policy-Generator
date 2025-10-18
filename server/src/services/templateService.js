const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const TPL_FILE = path.join(DATA_DIR, 'templates.json');

function ensureDataDir() { try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) {} }
function safeReadJson(fp) { try { if (!fs.existsSync(fp)) return []; const raw = fs.readFileSync(fp, 'utf8') || '[]'; return JSON.parse(raw || '[]'); } catch (e) { return []; } }
function writeJson(fp, arr) { try { fs.writeFileSync(fp, JSON.stringify(arr, null, 2), 'utf8'); return true;} catch(e){ return false; } }

// Simple templating helper: replace {{key}} and ${key}
function renderContent(content, variables) {
	let out = (content || '').toString();
	Object.entries(variables || {}).forEach(([k, v]) => {
		const re1 = new RegExp(`{{\\s*${k}\\s*}}`, 'g');
		const re2 = new RegExp(`\\$\\{\\s*${k}\\s*\\}`, 'g');
		out = out.replace(re1, String(v)).replace(re2, String(v));
	});
	return out;
}

// List templates (DB-first)
exports.list = async function() {
	try {
		const TemplateModel = require('../models/Template');
		if (TemplateModel && typeof TemplateModel.find === 'function') {
			const rows = await TemplateModel.find({}).lean();
			return Array.isArray(rows) ? rows : [];
		}
	} catch (e) { }
	// file fallback
	return Array.isArray(safeReadJson(TPL_FILE)) ? safeReadJson(TPL_FILE) : [];
};

exports.getById = async function(id) {
	try {
		const TemplateModel = require('../models/Template');
		if (TemplateModel && typeof TemplateModel.findOne === 'function') {
			const found = await TemplateModel.findOne({ $or: [{ id }, { title: id }] }).lean();
			if (found) return found;
		}
	} catch (e) { }
	const arr = Array.isArray(safeReadJson(TPL_FILE)) ? safeReadJson(TPL_FILE) : [];
	return arr.find(t => String(t.id) === String(id) || String(t.title) === String(id)) || null;
};

exports.create = async function(payload) {
	const id = payload.id || (payload.title ? payload.title.toLowerCase().replace(/[^a-z0-9]+/g,'_') : `tpl_${Date.now()}`);
	try {
		const TemplateModel = require('../models/Template');
		if (TemplateModel && typeof TemplateModel.create === 'function') {
			const obj = { id, title: payload.title || 'Untitled', content: payload.content || '', control: payload.control || '', version: payload.version || 'v1', usage: payload.usage || 0, variables: payload.variables || [] };
			const created = await TemplateModel.create(obj);
			return created;
		}
	} catch (e) { }
	// file fallback
	try {
		ensureDataDir();
		const arr = Array.isArray(safeReadJson(TPL_FILE)) ? safeReadJson(TPL_FILE) : [];
		const tpl = { id, title: payload.title || 'Untitled', content: payload.content || '', control: payload.control || '', version: payload.version || 'v1', usage: payload.usage || 0, variables: payload.variables || [] };
		arr.unshift(tpl);
		writeJson(TPL_FILE, arr);
		return tpl;
	} catch (err) {
		throw err;
	}
};

exports.update = async function(id, updates) {
	try {
		const TemplateModel = require('../models/Template');
		if (TemplateModel && typeof TemplateModel.findOneAndUpdate === 'function') {
			const updated = await TemplateModel.findOneAndUpdate({ $or: [{ id }, { title: id }] }, { $set: updates }, { new: true }).lean();
			if (updated) return updated;
		}
	} catch (e) { }
	// file fallback
	const arr = Array.isArray(safeReadJson(TPL_FILE)) ? safeReadJson(TPL_FILE) : [];
	const idx = arr.findIndex(t => String(t.id) === String(id) || String(t.title) === String(id));
	if (idx === -1) return null;
	arr[idx] = { ...arr[idx], ...updates };
	writeJson(TPL_FILE, arr);
	return arr[idx];
};

exports.delete = async function(id) {
	try {
		const TemplateModel = require('../models/Template');
		if (TemplateModel && typeof TemplateModel.deleteMany === 'function') {
			await TemplateModel.deleteMany({ $or: [{ id }, { title: id }] });
			return true;
		}
	} catch (e) { }
	const arr = Array.isArray(safeReadJson(TPL_FILE)) ? safeReadJson(TPL_FILE) : [];
	const remaining = arr.filter(t => !(String(t.id) === String(id) || String(t.title) === String(id)));
	writeJson(TPL_FILE, remaining);
	return true;
};

// Render a template with variables (returns the rendered string)
exports.render = async function(template_id, variables) {
	const tpl = await exports.getById(template_id);
	if (!tpl) return '';
	return renderContent(tpl.content || tpl.body || '', variables || {});
};
