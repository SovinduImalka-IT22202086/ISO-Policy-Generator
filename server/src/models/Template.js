let exported = {};
try {
	const mongoose = require('mongoose');
	const { Schema } = mongoose;

	const TemplateSchema = new Schema({
		id: { type: String, required: true, unique: true },
		title: { type: String, default: 'Untitled' },
		content: { type: String, default: '' },
		control: { type: String, default: '' },
		version: { type: String, default: 'v1' },
		usage: { type: Number, default: 0 },
		type: { type: String, default: 'policy' },
		variables: { type: Array, default: [] },
		createdAt: { type: Date, default: () => new Date() }
	}, { collection: 'templates', timestamps: false });

	try {
		exported = mongoose.model('Template');
	} catch (e) {
		exported = mongoose.model('Template', TemplateSchema);
	}
} catch (err) {
	// mongoose unavailable in dev/file-backup mode
	exported = {};
}

module.exports = exported;
