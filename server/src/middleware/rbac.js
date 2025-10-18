/**
 * RBAC middleware factory
 * Usage: const requireRole = require('../middleware/rbac'); router.post('/', authenticate, requireRole(['admin','owner']), handler)
 */
module.exports = function requiredRole(roles = []) {
	// roles can be a string or array
	const allowed = Array.isArray(roles) ? roles : (roles ? [roles] : []);
	return (req, res, next) => {
		try {
			if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
			// user role may be `role` or `roles` array
			const userRoles = [];
			if (req.user.role) userRoles.push(String(req.user.role));
			if (Array.isArray(req.user.roles)) userRoles.push(...req.user.roles.map(r => String(r)));
			// if no allowed roles specified, allow any authenticated user
			if (!allowed || allowed.length === 0) return next();
			// check intersection
			const has = userRoles.some(r => allowed.includes(r));
			if (has) return next();
			return res.status(403).json({ message: 'Forbidden' });
		} catch (err) {
			console.error('RBAC middleware error', err);
			return res.status(500).json({ message: 'RBAC error' });
		}
	};
};
