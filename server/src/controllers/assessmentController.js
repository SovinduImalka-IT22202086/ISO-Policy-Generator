const fs = require('fs');
const path = require('path');
const { recordAudit } = require('../utils/audit');

// Submit assessment responses (file-backed in dev)
exports.submit = async (req, res) => {
	const payload = req.body || {};
	const actor = { email: req.user?.email || payload.submitter || 'system' };
	try {
		const responseId = payload.response_id || `r_${Date.now()}`;
		const entry = {
			id: payload.id || null,
			response_id: responseId,
			questionnaire_id: payload.questionnaire_id || 'q_v1',
			answers: payload.answers || payload,
			createdAt: new Date().toISOString()
		};

		// Try DB model first
		try {
			let RespModel = null;
			try { RespModel = require('../models/Response'); } catch (e) { RespModel = null; }
			if (RespModel && typeof RespModel.create === 'function') {
				await RespModel.create(entry);
				await recordAudit({ actor, action: 'assessment.submit', entity: responseId, status: 'success', details: `questionnaire:${entry.questionnaire_id}` });
				return res.status(201).json({ success: true, data: entry });
			}
		} catch (dbErr) {
			console.warn('assessment submit db write failed, falling back to file', dbErr && dbErr.message);
		}

		// File-backed fallback
		const dataPath = path.resolve(__dirname, '../data/assessments.json');
		let arr = [];
		if (fs.existsSync(dataPath)) {
			const raw = fs.readFileSync(dataPath, 'utf8') || '[]';
			arr = JSON.parse(raw || '[]');
			if (!Array.isArray(arr)) arr = [];
		}

		const id = payload.id || String(arr.length + 1);
		entry.id = id;

		arr.push(entry);
		fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8');

		await recordAudit({ actor, action: 'assessment.submit', entity: responseId, status: 'success', details: `questionnaire:${entry.questionnaire_id}` });

		return res.status(201).json({ success: true, data: entry });
	} catch (err) {
		await recordAudit({ actor, action: 'assessment.submit', status: 'failure', details: String(err.message || err) });
		return res.status(500).json({ message: err.message || 'Failed to submit assessment' });
	}
};
