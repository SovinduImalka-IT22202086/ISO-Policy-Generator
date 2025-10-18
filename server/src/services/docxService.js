const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DOCS_FILE = path.join(DATA_DIR, 'documents.json');
const TPL_FILE = path.join(DATA_DIR, 'templates.json');

function ensureDataDir() {
	try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) { }
}

function safeReadJson(fp) {
	try { if (!fs.existsSync(fp)) return []; const raw = fs.readFileSync(fp, 'utf8') || '[]'; return JSON.parse(raw || '[]'); } catch (e) { return []; }
}

/**
 * Create a (docx-like) buffer from a template and variables, persist version.
 * Options: { template_id, variables, actor }
 * Returns: { document_version_id, buffer, meta }
 */
exports.create = async function createDoc(options = {}) {
	const template_id = options.template_id || options.template || 'unknown_template';
	const variables = options.variables || {};
	const actor = options.actor || { email: options.requestedBy || 'system' };

	const document_version_id = `dv_${Date.now()}`;

	// Load template content (DB-first not required here; template controller handles file store)
	let tpl = null;
	try {
		const TemplateModel = require('../models/Template');
		if (TemplateModel && typeof TemplateModel.findOne === 'function') {
			tpl = await TemplateModel.findOne({ $or: [{ id: template_id }, { title: template_id }] }).lean();
		}
	} catch (e) {
		tpl = null;
	}

	if (!tpl) {
		const arr = safeReadJson(TPL_FILE);
		tpl = arr.find(t => String(t.id) === String(template_id) || String(t.title) === String(template_id)) || arr[0] || { id: template_id, title: template_id, content: `# ${template_id}\n\nNo template content available.` };
	}

	// Very small templating: replace {{key}} and ${key} occurrences
	let content = (tpl.content || tpl.template || tpl.body || `# ${tpl.title || template_id}\n\n`).toString();
	Object.entries(variables || {}).forEach(([k, v]) => {
		const re1 = new RegExp(`{{\\s*${k}\\s*}}`, 'g');
		const re2 = new RegExp(`\\$\\{\\s*${k}\\s*\\}`, 'g');
		content = content.replace(re1, String(v)).replace(re2, String(v));
	});

	// Create a Buffer (for now plain text; consumer can treat as docx/octet if desired)
	const buffer = Buffer.from(content, 'utf8');
	const mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
	const meta = { document_version_id, template: tpl.id || template_id, variables, mime, size: buffer.length, createdAt: new Date().toISOString() };

	// Persist: try Mongo model first
	try {
		const DocModel = require('../models/DocumentVersion');
		if (DocModel && typeof DocModel.create === 'function') {
			// store string content for now
			await DocModel.create({ document_version_id, template: meta.template, variables: meta.variables, content, mime, size: meta.size, createdAt: new Date() });
			// recordAudit is handled by caller/controller
			return { document_version_id, buffer, meta };
		}
	} catch (e) {
		// fall through to file-backed persistence
	}

	// File-backed fallback: write to data/documents.json
	try {
		ensureDataDir();
		const arr = Array.isArray(safeReadJson(DOCS_FILE)) ? safeReadJson(DOCS_FILE) : [];
		const stored = {
			id: (arr.length + 1).toString(),
			document_version_id,
			template: meta.template,
			name: (tpl.title || template_id).replace(/_/g, ' '),
			variables: meta.variables,
			content,
			mime: meta.mime,
			size: meta.size,
			createdAt: meta.createdAt
		};
		arr.unshift(stored);
		fs.writeFileSync(DOCS_FILE, JSON.stringify(arr, null, 2), 'utf8');
		return { document_version_id, buffer, meta };
	} catch (err) {
		// If persistence fails, still return buffer but include error in meta
		meta._persistError = String(err.message || err);
		return { document_version_id, buffer, meta };
	}
};
