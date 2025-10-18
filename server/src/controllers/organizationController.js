const { recordAudit } = require('../utils/audit');

// Create organization (dev placeholder)
exports.create = async (req, res) => {
	const actor = { email: req.user?.email || req.body?.ownerEmail || 'system' };
	try {
		// In a real implementation, create org in DB. Here we just echo back payload.
		const org = { ...req.body, id: req.body.id || `org-${Date.now()}`, createdAt: new Date().toISOString() };
		await recordAudit({ actor, action: 'org.create', entity: org.id, status: 'success', details: org.organizationName || org.name || '' });
		return res.status(201).json(org);
	} catch (err) {
		await recordAudit({ actor, action: 'org.create', status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ message: err.message || 'Failed to create org' });
	}
};

// Update organization (dev placeholder)
exports.update = async (req, res) => {
	const actor = { email: req.user?.email || 'system' };
	try {
		const orgId = req.params.id;
		const updates = req.body;
		await recordAudit({ actor, action: 'org.update', entity: orgId, status: 'success', details: JSON.stringify(updates) });
		return res.json({ id: orgId, ...updates });
	} catch (err) {
		await recordAudit({ actor, action: 'org.update', entity: req.params.id, status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ message: err.message || 'Failed to update org' });
	}
};

// Delete organization (dev placeholder)
exports.delete = async (req, res) => {
	const actor = { email: req.user?.email || 'system' };
	try {
		const orgId = req.params.id;
		await recordAudit({ actor, action: 'org.delete', entity: orgId, status: 'success', details: '' });
		return res.json({ success: true });
	} catch (err) {
		await recordAudit({ actor, action: 'org.delete', entity: req.params.id, status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ message: err.message || 'Failed to delete org' });
	}
};
