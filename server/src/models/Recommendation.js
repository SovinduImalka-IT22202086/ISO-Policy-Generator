let exported = {};
try {
	const mongoose = require('mongoose');
	const { Schema } = mongoose;

	const RecommendationSchema = new Schema({
		id: { type: String, required: true, unique: true },
		org_id: { type: Schema.Types.Mixed, default: null },
		response_id: { type: Schema.Types.Mixed, default: null },
		recommendations: { type: Array, default: [] },
		createdAt: { type: Date, default: () => new Date() }
	}, { collection: 'recommendations', timestamps: false });

	try {
		exported = mongoose.model('Recommendation');
	} catch (e) {
		exported = mongoose.model('Recommendation', RecommendationSchema);
	}
} catch (err) {
	exported = {};
}

module.exports = exported;
