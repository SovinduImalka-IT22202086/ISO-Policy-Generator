let exported = {};
try {
  const mongoose = require('mongoose');
  const { Schema } = mongoose;

  const OtpSchema = new Schema({
    email: { type: String, required: true, index: true },
    codeHash: { type: String },
    codePlain: { type: String },
    expiresAt: { type: Date },
    createdAt: { type: Date, default: () => new Date() }
  }, { collection: 'otps', timestamps: false });

  try {
    exported = mongoose.model('Otp');
  } catch (e) {
    exported = mongoose.model('Otp', OtpSchema);
  }
} catch (err) {
  exported = {};
}

module.exports = exported;
