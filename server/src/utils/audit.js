const fs = require('fs');
const path = require('path');
let AuditTrail;
try {
  AuditTrail = require('../models/AuditTrail');
} catch (err) {
  // model may not exist in lightweight dev
}

async function recordAudit({ actor = {}, action = '', entity = null, status = 'info', details = '' }) {
  const entry = {
    timestamp: new Date().toISOString(),
    actor,
    action,
    entity,
    status,
    details
  };

  // Prefer DB model if present
  if (AuditTrail && typeof AuditTrail.create === 'function') {
    try {
      await AuditTrail.create(entry);
      return entry;
    } catch (err) {
      console.error('Audit DB write failed, falling back to file:', err.message);
    }
  }

  // File-backed fallback
  try {
    const dataPath = path.resolve(__dirname, '../data/activity.json');
    let arr = [];
    if (fs.existsSync(dataPath)) {
      const raw = fs.readFileSync(dataPath, 'utf8') || '[]';
      arr = JSON.parse(raw || '[]');
      if (!Array.isArray(arr)) arr = [];
    }
    arr.unshift(entry);
    // cap to 2000 entries to avoid unbounded growth
    if (arr.length > 2000) arr = arr.slice(0, 2000);
    fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8');
    return entry;
  } catch (err) {
    console.error('Failed to write audit file', err);
    return null;
  }
}

// List recent audit entries. opts: { limit, action, entity, status }
async function listAudits(opts = {}) {
  const { limit = 50, action, entity, status } = opts;
  const q = {};
  if (action) q.action = action;
  if (status) q.status = status;
  if (entity) q.entity = entity;

  if (AuditTrail && typeof AuditTrail.find === 'function') {
    try {
      const docs = await AuditTrail.find(q).sort({ timestamp: -1 }).limit(Number(limit) || 50).lean();
      return Array.isArray(docs) ? docs : [];
    } catch (err) {
      console.error('Audit DB read failed, falling back to file:', err.message);
    }
  }

  // file fallback
  try {
    const dataPath = path.resolve(__dirname, '../data/activity.json');
    if (!fs.existsSync(dataPath)) return [];
    const raw = fs.readFileSync(dataPath, 'utf8') || '[]';
    let arr = JSON.parse(raw || '[]');
    if (!Array.isArray(arr)) arr = [];
    // optional filtering
    let filtered = arr;
    if (action) filtered = filtered.filter(e => e.action === action);
    if (status) filtered = filtered.filter(e => e.status === status);
    if (entity) filtered = filtered.filter(e => String(e.entity) === String(entity));
    return filtered.slice(0, Number(limit) || 50);
  } catch (err) {
    console.error('Failed to read audit file', err);
    return [];
  }
}

module.exports = { recordAudit, listAudits };
