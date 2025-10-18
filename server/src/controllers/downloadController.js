const { recordAudit } = require('../utils/audit');

// List download entries (dev placeholder)
exports.list = async (req, res) => {
	return res.json([]);
};

// Handle download POST (expected by client): { document_version_id, format }
exports.handleDownload = async (req, res) => {
	const actor = { email: req.user?.email || req.body?.requestedBy || 'system' };
	try {
		const { document_version_id, format } = req.body || {};
		await recordAudit({ actor, action: 'document.download', entity: document_version_id, status: 'success', details: `format:${format || 'pdf'}` });
		// Return a small binary buffer as placeholder
		const payload = Buffer.from(`PDF content for ${document_version_id}`, 'utf8');
		res.setHeader('Content-Type', 'application/pdf');
		res.setHeader('Content-Disposition', `attachment; filename="${document_version_id}.${format || 'pdf'}"`);
		return res.send(payload);
	} catch (err) {
		await recordAudit({ actor, action: 'document.download', entity: req.body?.document_version_id, status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ message: err.message || 'Download failed' });
	}
};
