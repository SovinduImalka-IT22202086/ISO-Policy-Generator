const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DOCS_FILE = path.join(DATA_DIR, 'documents.json');
const TPL_FILE = path.join(DATA_DIR, 'templates.json');

function ensureDataDir() { try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) {} }
function safeReadJson(fp) { try { if (!fs.existsSync(fp)) return []; const raw = fs.readFileSync(fp, 'utf8') || '[]'; return JSON.parse(raw || '[]'); } catch (e) { return []; } }

/**
 * Create a PDF-like Buffer from a template id and variables.
 * Options: { template_id, variables, actor }
 * Returns: { document_version_id, buffer, meta }
 */
exports.create = async function createPdf(options = {}) {
	const template_id = options.template_id || options.template || 'unknown_template';
	const variables = options.variables || {};
	const document_version_id = `dv_${Date.now()}`;

	// Load template (try DB Template model first)
	let tpl = null;
	try {
		const TemplateModel = require('../models/Template');
		if (TemplateModel && typeof TemplateModel.findOne === 'function') {
			tpl = await TemplateModel.findOne({ $or: [{ id: template_id }, { title: template_id }] }).lean();
		}
	} catch (e) { tpl = null; }

	if (!tpl) {
		const arr = safeReadJson(TPL_FILE);
		tpl = arr.find(t => String(t.id) === String(template_id) || String(t.title) === String(template_id)) || arr[0] || { id: template_id, title: template_id, content: `# ${template_id}\n\nNo template content available.` };
	}

	// Simple templating replacement
	let content = (tpl.content || tpl.template || tpl.body || `# ${tpl.title || template_id}\n\n`).toString();
	Object.entries(variables || {}).forEach(([k, v]) => {
		const re1 = new RegExp(`{{\\s*${k}\\s*}}`, 'g');
		const re2 = new RegExp(`\\$\\{\\s*${k}\\s*\\}`, 'g');
		content = content.replace(re1, String(v)).replace(re2, String(v));
	});

	// For now, create a simple PDF-like buffer by prefixing with a PDF header marker (not a real PDF)
	const body = `PDF GENERATED FROM TEMPLATE: ${tpl.title || template_id}\n\n${content}`;
	const buffer = Buffer.from(body, 'utf8');
	const mime = 'application/pdf';
	const meta = { document_version_id, template: tpl.id || template_id, variables, mime, size: buffer.length, createdAt: new Date().toISOString() };

	// Persist via DocumentVersion model if available
	try {
		const DocModel = require('../models/DocumentVersion');
		if (DocModel && typeof DocModel.create === 'function') {
			await DocModel.create({ document_version_id, template: meta.template, variables: meta.variables, content: body, mime, size: meta.size, createdAt: new Date() });
			return { document_version_id, buffer, meta };
		}
	} catch (e) { /* fall back */ }

	// File fallback
	try {
		ensureDataDir();
		const arr = Array.isArray(safeReadJson(DOCS_FILE)) ? safeReadJson(DOCS_FILE) : [];
		const stored = {
			id: (arr.length + 1).toString(),
			document_version_id,
			template: meta.template,
			name: (tpl.title || template_id).replace(/_/g, ' '),
			variables: meta.variables,
			content: body,
			mime: meta.mime,
			size: meta.size,
			createdAt: meta.createdAt
		};
		arr.unshift(stored);
		fs.writeFileSync(DOCS_FILE, JSON.stringify(arr, null, 2), 'utf8');
		return { document_version_id, buffer, meta };
	} catch (err) {
		meta._persistError = String(err.message || err);
		return { document_version_id, buffer, meta };
	}
};
