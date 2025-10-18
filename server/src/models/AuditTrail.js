// AuditTrail model - prefer Mongoose when available
let exported = {};
try {
	const mongoose = require('mongoose');
	const { Schema } = mongoose;

	const AuditSchema = new Schema({
		timestamp: { type: Date, default: () => new Date() },
		actor: { type: Schema.Types.Mixed, default: {} },
		action: { type: String, required: true },
		entity: { type: Schema.Types.Mixed, default: null },
		status: { type: String, default: 'info' },
		details: { type: String, default: '' }
	}, { collection: 'audit_trail', timestamps: false });

	// avoid model overwrite issues with hot reload / nodemon
	try {
		exported = mongoose.model('AuditTrail');
	} catch (e) {
		exported = mongoose.model('AuditTrail', AuditSchema);
	}
} catch (err) {
	// mongoose not available or failed - export an empty object so callers fall back to file store
	exported = {};
}

module.exports = exported;
