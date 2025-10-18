let exported = {};
try {
	const mongoose = require('mongoose');
	const { Schema } = mongoose;

	const DocVerSchema = new Schema({
		document_version_id: { type: String, required: true, unique: true },
		template: { type: String },
		variables: { type: Schema.Types.Mixed, default: {} },
		content: { type: String },
		mime: { type: String, default: 'text/plain' },
		size: { type: Number, default: 0 },
		createdAt: { type: Date, default: () => new Date() }
	}, { collection: 'document_versions', timestamps: false });

	try {
		exported = mongoose.model('DocumentVersion');
	} catch (e) {
		exported = mongoose.model('DocumentVersion', DocVerSchema);
	}
} catch (err) {
	exported = {};
}

module.exports = exported;
