const { recordAudit } = (() => {
	try { return require('../utils/audit'); } catch (e) { return {}; }
})();

module.exports = async (err, req, res, next) => {
	// Basic logging
	console.error('Unhandled error:', err && err.stack ? err.stack : err);

	// Try to record a brief audit entry for server errors (best-effort)
	try {
		if (typeof recordAudit === 'function') {
			// don't await to avoid delaying response, but catch failures
			recordAudit({ actor: { email: req.user?.email || req.ip || 'system' }, action: 'server.error', status: 'error', details: String(err && err.message ? err.message : err) }).catch(() => {});
		}
	} catch (e) {
		// ignore audit errors
	}

	const status = (err && err.status) ? err.status : 500;
	const message = (err && err.message) ? err.message : 'Internal server error';
	const payload = { error: message };
	if (process.env.NODE_ENV === 'development' && err && err.stack) payload.stack = err.stack;
	try {
		res.status(status).json(payload);
	} catch (e) {
		// falling back to plain text
		try { res.status(status).send(message); } catch (e2) { /* ignore */ }
	}
};
