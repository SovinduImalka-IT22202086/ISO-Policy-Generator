const { recordAudit } = require('../utils/audit');

// Simple login handler (dev placeholder). Records audit events on success/failure.
exports.login = async (req, res) => {
	const { email, password } = req.body || {};
	const actor = { email: email || 'unknown' };
	try {
		// In a real implementation you'd validate credentials here.
		// We treat any non-empty email as a successful dev login for now.
		if (!email) {
			await recordAudit({ actor, action: 'auth.login', status: 'failure', details: 'Missing email' });
			return res.status(400).json({ message: 'Email required' });
		}

		// success path
		await recordAudit({ actor, action: 'auth.login', status: 'success', details: 'Dev login' });
		// Return a fake token in dev to allow admin UI to call protected endpoints
		return res.json({ ok: true, token: 'dev-token', user: { email } });
	} catch (err) {
		await recordAudit({ actor, action: 'auth.login', status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ message: err.message || 'Login failed' });
	}
};
