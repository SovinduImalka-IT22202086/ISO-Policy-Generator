let exported = {};
try {
	const mongoose = require('mongoose');
	const { Schema } = mongoose;

	const OrgSchema = new Schema({
		organizationName: { type: String, required: true },
		name: { type: String },
		slug: { type: String, index: true },
		industry: { type: String },
		size: { type: String },
		address: { type: String },
		contactEmail: { type: String },
		contactPersonName: { type: String },
		phone: { type: String },
		meta: { type: Schema.Types.Mixed, default: {} },
		createdAt: { type: Date, default: () => new Date() }
	}, { collection: 'organizations', timestamps: false });

	// prevent model overwrite in watch mode
	try {
		exported = mongoose.model('Organization');
	} catch (e) {
		exported = mongoose.model('Organization', OrgSchema);
	}
} catch (err) {
	// mongoose not available in lightweight dev mode - keep export empty for file fallback
	exported = {};
}

module.exports = exported;
