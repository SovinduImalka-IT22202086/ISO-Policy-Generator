let exported = {};
try {
	const mongoose = require('mongoose');
	const { Schema } = mongoose;

	const ResponseSchema = new Schema({
		id: { type: String },
		response_id: { type: String, required: true, unique: true },
		questionnaire_id: { type: String, default: 'q_v1' },
		answers: { type: Schema.Types.Mixed, default: {} },
		createdAt: { type: Date, default: () => new Date() }
	}, { collection: 'responses', timestamps: false });

	try {
		exported = mongoose.model('Response');
	} catch (e) {
		exported = mongoose.model('Response', ResponseSchema);
	}
} catch (err) {
	exported = {};
}

module.exports = exported;
