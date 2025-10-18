let exported = {};
try {
  const mongoose = require('mongoose');
  const { Schema } = mongoose;

  const TenantSchema = new Schema({
    tenantId: { type: String, required: true, unique: true },
    organizationId: { type: Schema.Types.Mixed, default: null },
    name: { type: String },
    slug: { type: String, index: true },
    plan: { type: String, default: 'free' },
    status: { type: String, default: 'active' },
    meta: { type: Schema.Types.Mixed, default: {} },
    createdAt: { type: Date, default: () => new Date() }
  }, { collection: 'tenants', timestamps: false });

  try {
    exported = mongoose.model('Tenant');
  } catch (e) {
    exported = mongoose.model('Tenant', TenantSchema);
  }
} catch (err) {
  // mongoose not available in lightweight/dev mode — fall back to file-backed stores
  exported = {};
}

module.exports = exported;
module.exports = {};
