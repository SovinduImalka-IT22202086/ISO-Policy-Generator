const { recordAudit } = require('../utils/audit');
// Render / generate a document (dev placeholder) and persist when model available
exports.render = async (req, res) => {
	const actor = { email: req.user?.email || req.body?.requestedBy || 'system' };
	try {
		const { template_id, variables } = req.body || {};
		const documentVersionId = `dv_${Date.now()}`;
		const doc = {
			document_version_id: documentVersionId,
			template: template_id || 'unknown',
			variables: variables || {},
			content: `Generated document for template ${template_id}`,
			createdAt: new Date().toISOString(),
			mime: 'text/plain',
			size: Buffer.from(`Generated document for template ${template_id}`).length
		};

		// Try to persist to DB if model exists
		try {
			const DocModel = require('../models/DocumentVersion');
			if (DocModel && typeof DocModel.create === 'function') {
				await DocModel.create({ ...doc });
			}
		} catch (e) {
			// ignore - fallback to in-memory response
		}

		await recordAudit({ actor, action: 'document.generate', entity: documentVersionId, status: 'success', details: `template:${template_id}` });
		return res.status(201).json({ document_version_id: documentVersionId, data: doc });
	} catch (err) {
		await recordAudit({ actor, action: 'document.generate', status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ message: err.message || 'Failed to generate document' });
	}
};

// Download by id (legacy placeholder)
exports.download = (req, res) => {
	const id = req.params.id || 'unknown';
	const content = `Document download placeholder for ${id}`;
	res.setHeader('Content-Type', 'text/plain');
	res.setHeader('Content-Disposition', `attachment; filename="${id}.txt"`);
	return res.send(Buffer.from(content, 'utf8'));
};
