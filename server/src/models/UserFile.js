let exported = {};
try {
  const mongoose = require('mongoose');
  const { Schema } = mongoose;

  const UserFileSchema = new Schema({
    userId: { type: String, required: true, index: true },
    orgId: { type: String, index: true },
    name: { type: String, required: true },
    type: { type: String, enum: ['pdf', 'docx', 'zip', 'txt', 'other'], default: 'other', index: true },
    mime: { type: String },
    size: { type: Number, default: 0 },
    sourceId: { type: String }, // e.g., document id/version id
    kind: { type: String, enum: ['generated', 'downloaded'], required: true, index: true },
    createdAt: { type: Date, default: () => new Date(), index: true }
  }, { collection: 'user_files', timestamps: false });

  try {
    exported = mongoose.model('UserFile');
  } catch (e) {
    exported = mongoose.model('UserFile', UserFileSchema);
  }
} catch (err) {
  exported = {};
}

module.exports = exported;
