const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: false },
  password: { type: String, required: false },
  roles: { type: [String], default: ['user'] },
  status: { type: String, enum: ['active','inactive','suspended'], default: 'active' },
  lastLogin: { type: Date, required: false },
  organizationName: { type: String, required: false },
  jobTitle: { type: String, required: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models && mongoose.models.User ? mongoose.models.User : mongoose.model('User', UserSchema);
