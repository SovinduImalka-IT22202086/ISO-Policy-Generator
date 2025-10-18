// Common validation helpers used by controllers
function isEmail(value) {
	if (!value) return false;
	const v = String(value).trim().toLowerCase();
	// simple RFC-like check
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function isStrongPassword(pw, options = {}) {
	if (!pw || typeof pw !== 'string') return false;
	const minLen = options.minLength || 8;
	if (pw.length < minLen) return false;
	// require letters and numbers by default
	if (!/[a-zA-Z]/.test(pw)) return false;
	if (!/[0-9]/.test(pw)) return false;
	// optional: require special char
	if (options.requireSpecial && !/[\W_]/.test(pw)) return false;
	return true;
}

function required(value) {
	if (value === null || value === undefined) return false;
	if (typeof value === 'string') return value.trim().length > 0;
	if (Array.isArray(value)) return value.length > 0;
	if (typeof value === 'object') return Object.keys(value).length > 0;
	return true;
}

function sanitizeString(s) {
	if (s === null || s === undefined) return s;
	return String(s).trim();
}

function normalizeEmail(e) {
	if (!e) return e;
	return String(e).trim().toLowerCase();
}

/**
 * Generic validate function.
 * schema: { fieldName: { required?: bool, validators?: [fn|name], message?: string } }
 * returns: { valid: bool, errors: { field: message } }
 */
function validate(schema = {}, obj = {}) {
	const errors = {};
	for (const [field, cfg] of Object.entries(schema || {})) {
		const v = obj[field];
		if (cfg.required) {
			if (!required(v)) {
				errors[field] = cfg.message || 'Required';
				continue;
			}
		}
		if (cfg.validators && Array.isArray(cfg.validators)) {
			for (const validator of cfg.validators) {
				let ok = true;
				if (typeof validator === 'function') ok = validator(v);
				else if (validator === 'email') ok = isEmail(v);
				else if (validator === 'password') ok = isStrongPassword(v);
				else if (validator === 'required') ok = required(v);
				if (!ok) { errors[field] = cfg.message || 'Invalid'; break; }
			}
		}
	}
	return { valid: Object.keys(errors).length === 0, errors };
}

module.exports = { isEmail, isStrongPassword, required, sanitizeString, normalizeEmail, validate };
