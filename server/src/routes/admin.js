const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { authenticate, authorize } = require('../middleware/auth');
const { recordAudit } = require('../utils/audit');

router.use(authenticate);
router.use(authorize(['admin', 'owner']));

const DATA_DIR = path.resolve(__dirname, '../data');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

function safeReadJson(fp) {
  if (!fs.existsSync(fp)) return [];
  try { return JSON.parse(fs.readFileSync(fp, 'utf8') || '[]'); } catch (e) { return []; }
}

function readSettings() {
  try {
    if (!fs.existsSync(SETTINGS_FILE)) {
      return {
        security: {
          requireMFA: false,
          auditLogging: true,
          sessionTimeoutMinutes: 30
        }
      };
    }
    const raw = fs.readFileSync(SETTINGS_FILE, 'utf8') || '{}';
    const parsed = JSON.parse(raw || '{}');
    // ensure defaults
    const security = parsed.security || {};
    return {
      security: {
        requireMFA: !!security.requireMFA,
        auditLogging: security.auditLogging !== undefined ? !!security.auditLogging : true,
        sessionTimeoutMinutes: Number(security.sessionTimeoutMinutes || 30)
      }
    };
  } catch (e) {
    return {
      security: { requireMFA: false, auditLogging: true, sessionTimeoutMinutes: 30 }
    };
  }
}

function writeSettings(settings) {
  try {
    const next = readSettings();
    const merged = {
      ...next,
      ...settings,
      security: { ...next.security, ...(settings.security || {}) }
    };
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(merged, null, 2), 'utf8');
    return merged;
  } catch (e) {
    throw e;
  }
}

// Organizations
router.get('/organizations', (req, res) => {
  (async () => {
    try {
      // Try DB first
      let OrgModel = null;
      try { OrgModel = require('../models/Organization'); } catch (e) { OrgModel = null; }
      if (OrgModel && typeof OrgModel.find === 'function') {
        const list = await OrgModel.find().sort({ createdAt: -1 }).lean();
        return res.json(list);
      }
    } catch (dbErr) {
      console.warn('admin/organizations db read failed, falling back to file', dbErr && dbErr.message);
    }

    try {
      const arr = safeReadJson(path.join(DATA_DIR, 'orgs.json'));
      arr.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      return res.json(arr);
    } catch (err) { return res.status(500).json({ message: err.message }); }
  })();
});

router.get('/organizations/:id', (req, res) => {
  (async () => {
    const id = req.params.id;
    try {
      let OrgModel = null;
      try { OrgModel = require('../models/Organization'); } catch (e) { OrgModel = null; }
      if (OrgModel && typeof OrgModel.findById === 'function') {
        let found = null;
        try { found = await OrgModel.findById(id).lean(); } catch (_) { found = null; }
        if (!found) found = await OrgModel.findOne({ $or: [{ organizationName: id }, { name: id }, { slug: id }, { id }] }).lean();
        if (found) return res.json(found);
      }
    } catch (dbErr) {
      console.warn('admin/organizations/:id db read failed, falling back to file', dbErr && dbErr.message);
    }

    try {
      const arr = safeReadJson(path.join(DATA_DIR, 'orgs.json'));
      const found = arr.find(o => String(o.id) === String(id) || String(o._id) === String(id) || String(o.organizationName) === String(id) || String(o.name) === String(id));
      if (!found) return res.status(404).json({ message: 'Organization not found' });
      return res.json(found);
    } catch (err) { return res.status(500).json({ message: err.message }); }
  })();
});

// Admin dashboard stats - prefer DB values when available, otherwise fall back to file stores
router.get('/stats', async (req, res) => {
  try {
    // users
    let totalUsers = 0;
    try {
      const UserModel = require('../models/User');
      totalUsers = await UserModel.countDocuments();
    } catch (e) {
      try {
        const users = safeReadJson(path.join(DATA_DIR, 'users.json')) || [];
        totalUsers = Array.isArray(users) ? users.length : 0;
      } catch (ee) { totalUsers = 0; }
    }

    // orgs
    let totalOrgs = 0;
    try {
      const orgs = safeReadJson(path.join(DATA_DIR, 'orgs.json')) || [];
      totalOrgs = Array.isArray(orgs) ? orgs.length : 0;
    } catch (e) { totalOrgs = 0; }

    // docs
    let totalDocs = 0;
    try {
      const docs = safeReadJson(path.join(DATA_DIR, 'documents.json')) || [];
      totalDocs = Array.isArray(docs) ? docs.length : 0;
    } catch (e) { totalDocs = 0; }

    const stats = {
      totalUsers,
      totalOrgs,
      totalDocs,
      activeSessions: 0,
      // placeholders for change metrics used in UI
      userChange: '',
      orgChange: '',
      docChange: ''
    };

    return res.json({ data: stats });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/organizations/:id', (req, res) => {
  (async () => {
    const id = req.params.id;
    const updates = req.body || {};
    try {
      let OrgModel = null;
      try { OrgModel = require('../models/Organization'); } catch (e) { OrgModel = null; }
      if (OrgModel && typeof OrgModel.findByIdAndUpdate === 'function') {
        const updated = await OrgModel.findByIdAndUpdate(id, updates, { new: true }).lean();
        if (updated) return res.json(updated);
        const byName = await OrgModel.findOneAndUpdate({ organizationName: id }, updates, { new: true }).lean();
        if (byName) return res.json(byName);
      }
    } catch (dbErr) {
      console.warn('admin/organizations PUT db update failed, falling back to file store', dbErr && dbErr.message);
    }

    try {
      const dataPath = path.join(DATA_DIR, 'orgs.json');
      if (!fs.existsSync(dataPath)) return res.status(404).json({ message: 'Organization not found' });
      const arr = safeReadJson(dataPath);
      const idx = arr.findIndex(o => String(o.id) === String(id) || String(o._id) === String(id));
      if (idx === -1) return res.status(404).json({ message: 'Organization not found' });
      arr[idx] = { ...arr[idx], ...updates };
      fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8');
      return res.json(arr[idx]);
    } catch (err) { return res.status(400).json({ message: err.message }); }
  })();
});

router.delete('/organizations/:id', (req, res) => {
  (async () => {
    const id = req.params.id;
    try {
      let OrgModel = null;
      try { OrgModel = require('../models/Organization'); } catch (e) { OrgModel = null; }
      if (OrgModel && typeof OrgModel.findByIdAndDelete === 'function') {
        const removed = await OrgModel.findByIdAndDelete(id).lean();
        if (removed) return res.json({ success: true });
        const byName = await OrgModel.findOneAndDelete({ organizationName: id }).lean();
        if (byName) return res.json({ success: true });
      }
    } catch (dbErr) {
      console.warn('admin/organizations DELETE db failed, falling back to file store', dbErr && dbErr.message);
    }

    try {
      const dataPath = path.join(DATA_DIR, 'orgs.json');
      if (!fs.existsSync(dataPath)) return res.status(404).json({ message: 'Organization not found' });
      let arr = safeReadJson(dataPath);
      const initial = arr.length;
      arr = arr.filter(o => !(String(o.id) === String(id) || String(o._id) === String(id) || String(o.organizationName) === String(id) || String(o.name) === String(id)));
      if (arr.length === initial) return res.status(404).json({ message: 'Organization not found' });
      fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8');
      return res.json({ success: true });
    } catch (err) { return res.status(500).json({ message: err.message }); }
  })();
});

// User management (file-backed)
router.get('/users', async (req, res) => {
  const page = parseInt(req.query.page || '1', 10) || 1;
  const limit = Math.min(parseInt(req.query.limit || '50', 10) || 50, 1000);
  const start = (page - 1) * limit;
  // Try DB first
  try {
    let UserModel = null;
    try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
    if (UserModel) {
      const total = await UserModel.countDocuments();
      const users = await UserModel.find().sort({ createdAt: -1 }).skip(start).limit(limit).lean();
      return res.json({ data: users, total });
    }
  } catch (dbErr) {
    // noop - fallback to file
    console.warn('admin/users: db read failed, falling back to file store', dbErr && dbErr.message);
  }

  // File-backed fallback
  try {
    const dataPath = path.join(DATA_DIR, 'users.json');
    const arr = Array.isArray(safeReadJson(dataPath)) ? safeReadJson(dataPath) : [];
    // most-recent first
    arr.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    const pageData = arr.slice(start, start + limit);
    return res.json({ data: pageData, total: arr.length });
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

router.get('/users/:id', async (req, res) => {
  const id = req.params.id;
  try {
    let UserModel = null;
    try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
    if (UserModel) {
      // Try by ObjectId first, then by email
      let found = null;
      try { found = await UserModel.findById(id).lean(); } catch (e) { found = null; }
      if (!found) {
        found = await UserModel.findOne({ email: id }).lean();
      }
      if (found) return res.json(found);
    }
  } catch (dbErr) {
    console.warn('admin/users/:id db read failed, falling back to file store', dbErr && dbErr.message);
  }

  // File fallback
  try {
    const dataPath = path.join(DATA_DIR, 'users.json');
    const arr = Array.isArray(safeReadJson(dataPath)) ? safeReadJson(dataPath) : [];
    const found = arr.find(u => String(u.id) === String(id) || String(u._id) === String(id) || String(u.email) === String(id));
    if (!found) return res.status(404).json({ message: 'User not found' });
    return res.json(found);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

router.post('/users', async (req, res) => {
  const payload = req.body || {};
  try {
    let UserModel = null;
    try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
    if (UserModel) {
      // Create in DB
      const toCreate = {
        email: payload.email,
        name: payload.name || payload.fullName || payload.username || '',
        roles: payload.role ? [payload.role] : (payload.roles || ['user']),
        status: payload.status || 'active',
        organizationName: payload.organizationName,
        jobTitle: payload.jobTitle,
      };
      const created = await UserModel.create(toCreate);
      return res.status(201).json(created.toObject ? created.toObject() : created);
    }
  } catch (dbErr) {
    console.warn('admin/users POST db create failed, falling back to file store', dbErr && dbErr.message);
  }

  // file fallback
  try {
    const dataPath = path.join(DATA_DIR, 'users.json');
    const arr = Array.isArray(safeReadJson(dataPath)) ? safeReadJson(dataPath) : [];
    const id = payload.id || `u-${Date.now()}`;
    const user = {
      id,
      name: payload.name || payload.fullName || payload.username || 'User',
      email: payload.email || '',
      role: payload.role || 'viewer',
      status: payload.status || 'active',
      createdAt: new Date().toISOString(),
      ...payload
    };
    arr.unshift(user);
    fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8');
    return res.status(201).json(user);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

router.put('/users/:id', async (req, res) => {
  const id = req.params.id;
  const payload = req.body || {};
  try {
    let UserModel = null;
    try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
    if (UserModel) {
      const updated = await UserModel.findByIdAndUpdate(id, payload, { new: true }).lean();
      if (updated) return res.json(updated);
      // try by email
      const byEmail = await UserModel.findOneAndUpdate({ email: id }, payload, { new: true }).lean();
      if (byEmail) return res.json(byEmail);
    }
  } catch (dbErr) {
    console.warn('admin/users PUT db update failed, falling back to file store', dbErr && dbErr.message);
  }

  // file fallback
  try {
    const dataPath = path.join(DATA_DIR, 'users.json');
    const arr = Array.isArray(safeReadJson(dataPath)) ? safeReadJson(dataPath) : [];
    const idx = arr.findIndex(u => String(u.id) === String(id) || String(u._id) === String(id) || String(u.email) === String(id));
    if (idx === -1) return res.status(404).json({ message: 'User not found' });
    arr[idx] = { ...arr[idx], ...payload };
    fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8');
    return res.json(arr[idx]);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

router.delete('/users/:id', async (req, res) => {
  const id = req.params.id;
  try {
    let UserModel = null;
    try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
    if (UserModel) {
      const removed = await UserModel.findByIdAndDelete(id).lean();
      if (removed) return res.json({ success: true });
      const byEmail = await UserModel.findOneAndDelete({ email: id }).lean();
      if (byEmail) return res.json({ success: true });
    }
  } catch (dbErr) {
    console.warn('admin/users DELETE db failed, falling back to file store', dbErr && dbErr.message);
  }

  // file fallback
  try {
    const dataPath = path.join(DATA_DIR, 'users.json');
    let arr = Array.isArray(safeReadJson(dataPath)) ? safeReadJson(dataPath) : [];
    const initial = arr.length;
    arr = arr.filter(u => !(String(u.id) === String(id) || String(u._id) === String(id) || String(u.email) === String(id)));
    if (arr.length === initial) return res.status(404).json({ message: 'User not found' });
    fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8');
    return res.json({ success: true });
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

router.patch('/users/:id/role', async (req, res) => {
  const id = req.params.id;
  const { role } = req.body || {};
  if (!role) return res.status(400).json({ message: 'role is required' });
  try {
    let UserModel = null;
    try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
    if (UserModel) {
      const updated = await UserModel.findByIdAndUpdate(id, { roles: [role] }, { new: true }).lean();
      if (updated) return res.json(updated);
      const byEmail = await UserModel.findOneAndUpdate({ email: id }, { roles: [role] }, { new: true }).lean();
      if (byEmail) return res.json(byEmail);
    }
  } catch (dbErr) {
    console.warn('admin/users/:id/role db failed, falling back to file store', dbErr && dbErr.message);
  }

  // file fallback
  try {
    const dataPath = path.join(DATA_DIR, 'users.json');
    const arr = Array.isArray(safeReadJson(dataPath)) ? safeReadJson(dataPath) : [];
    const idx = arr.findIndex(u => String(u.id) === String(id) || String(u._id) === String(id));
    if (idx === -1) return res.status(404).json({ message: 'User not found' });
    arr[idx].role = role;
    fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8');
    return res.json(arr[idx]);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

router.patch('/users/:id/status', async (req, res) => {
  const id = req.params.id;
  try {
    let UserModel = null;
    try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
    if (UserModel) {
      const payloadStatus = req.body && req.body.status ? req.body.status : undefined;
      let updated = null;
      if (payloadStatus) {
        updated = await UserModel.findByIdAndUpdate(id, { status: payloadStatus }, { new: true }).lean();
        if (!updated) updated = await UserModel.findOneAndUpdate({ email: id }, { status: payloadStatus }, { new: true }).lean();
      } else {
        // toggle
        const doc = await UserModel.findById(id).lean();
        if (!doc) {
          const byEmail = await UserModel.findOne({ email: id }).lean();
          if (byEmail) doc = byEmail;
        }
        if (doc) {
          const newStatus = doc.status === 'active' ? 'disabled' : 'active';
          updated = await UserModel.findByIdAndUpdate(doc._id, { status: newStatus }, { new: true }).lean();
        }
      }
      if (updated) return res.json(updated);
    }
  } catch (dbErr) {
    console.warn('admin/users/:id/status db failed, falling back to file store', dbErr && dbErr.message);
  }

  // file fallback
  try {
    const dataPath = path.join(DATA_DIR, 'users.json');
    const arr = Array.isArray(safeReadJson(dataPath)) ? safeReadJson(dataPath) : [];
    const idx = arr.findIndex(u => String(u.id) === String(id) || String(u._id) === String(id));
    if (idx === -1) return res.status(404).json({ message: 'User not found' });
    const newStatus = req.body && req.body.status ? req.body.status : (arr[idx].status === 'active' ? 'disabled' : 'active');
    arr[idx].status = newStatus;
    fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8');
    return res.json(arr[idx]);
  } catch (err) { return res.status(500).json({ message: err.message }); }
});

// Templates (file-backed)
const fileUploadController = require('../controllers/fileUploadController');

router.get('/templates', (req, res) => { 
  try { 
    const templatesPath = path.join(DATA_DIR, 'templates.json');
    const templates = safeReadJson(templatesPath);
    // Return templates without full content to reduce payload size
    const templatesLight = templates.map(t => ({
      id: t.id,
      title: t.title,
      control: t.control,
      version: t.version,
      usage: t.usage,
      fileName: t.fileName,
      fileType: t.fileType,
      extractedTextFile: t.extractedTextFile,
      uploadedAt: t.uploadedAt,
      // Include only a preview of content (first 200 chars)
      contentPreview: t.content ? t.content.substring(0, 200) + '...' : ''
    }));
    return res.json(templatesLight); 
  } catch (err) { 
    console.error('Error loading templates:', err);
    return res.status(500).json({ message: err.message }); 
  } 
});

// File upload endpoint with text extraction
router.post('/templates/upload', fileUploadController.uploadTemplate);

// Extract text only (no persistence)
router.post('/templates/extract-text', fileUploadController.extractTextOnly);

// Get extracted text file
router.get('/templates/extracted/:fileName', fileUploadController.getExtractedText);

// Get single template with full content (after other specific routes)
router.get('/templates/:id', (req, res) => { 
  try { 
    const templates = safeReadJson(path.join(DATA_DIR, 'templates.json'));
    const template = templates.find(t => String(t.id) === String(req.params.id));
    if (!template) return res.status(404).json({ message: 'Template not found' });
    return res.json(template); 
  } catch (err) { 
    return res.status(500).json({ message: err.message }); 
  } 
});

// Regular template creation (for manual entry)
router.post('/templates', (req, res) => { try { const dataPath = path.join(DATA_DIR, 'templates.json'); const arr = safeReadJson(dataPath); const payload = req.body || {}; const id = payload.id || `tpl-${Date.now()}`; const tpl = { id, title: payload.title || 'New Template', content: payload.content || '', control: payload.control || '', version: payload.version || 'v1' }; arr.unshift(tpl); fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8'); return res.status(201).json(tpl); } catch (err) { return res.status(500).json({ message: err.message }); } });

router.put('/templates/:id', (req, res) => { try { const dataPath = path.join(DATA_DIR, 'templates.json'); const arr = safeReadJson(dataPath); const idx = arr.findIndex(t => String(t.id) === String(req.params.id)); if (idx === -1) return res.status(404).json({ message: 'Template not found' }); arr[idx] = { ...arr[idx], ...req.body }; fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8'); return res.json(arr[idx]); } catch (err) { return res.status(500).json({ message: err.message }); } });

router.delete('/templates/:id', (req, res) => { try { const dataPath = path.join(DATA_DIR, 'templates.json'); let arr = safeReadJson(dataPath); const initial = arr.length; arr = arr.filter(t => String(t.id) !== String(req.params.id)); if (arr.length === initial) return res.status(404).json({ message: 'Template not found' }); fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), 'utf8'); return res.json({ success: true }); } catch (err) { return res.status(500).json({ message: err.message }); } });

// Activity / Audit (file-backed)
router.get('/activity', (req, res) => { try { const dataPath = path.join(DATA_DIR, 'activity.json'); const arr = safeReadJson(dataPath); arr.sort((a, b) => new Date(b.timestamp || b.time || b.createdAt || 0).getTime() - new Date(a.timestamp || a.time || a.createdAt || 0).getTime()); return res.json(arr.slice(0, Math.min(parseInt(req.query.limit || '20', 10), 200))); } catch (err) { return res.status(500).json({ message: err.message }); } });
router.delete('/activity', (req, res) => { try { fs.writeFileSync(path.join(DATA_DIR, 'activity.json'), JSON.stringify([], null, 2), 'utf8'); return res.json({ success: true }); } catch (err) { return res.status(500).json({ message: err.message }); } });

router.get('/audit', (req, res) => { try { const qLimit = Math.min(parseInt(req.query.limit || '200', 10) || 200, 1000); const filterUser = req.query.user; const dataPath = path.join(DATA_DIR, 'activity.json'); const raw = safeReadJson(dataPath); let arr = Array.isArray(raw) ? raw : []; if (filterUser) { arr = arr.filter(a => { const u = (a.actor && (a.actor.email || a.actor)) || a.user || a.actorEmail || (a.actorId && a.actorId.email); return String(u || '').toLowerCase() === String(filterUser || '').toLowerCase(); }); } arr.sort((a, b) => new Date(b.timestamp || b.time || b.createdAt || 0).getTime() - new Date(a.timestamp || a.time || a.createdAt || 0).getTime()); return res.json(arr.slice(0, qLimit)); } catch (err) { return res.status(500).json({ message: err.message }); } });

router.get('/audit/export', (req, res) => { try { const qLimit = Math.min(parseInt(req.query.limit || '200', 10) || 200, 1000); const filterUser = req.query.user; const dataPath = path.join(DATA_DIR, 'activity.json'); const raw = safeReadJson(dataPath); let arr = Array.isArray(raw) ? raw : []; if (filterUser) { arr = arr.filter(a => { const u = (a.actor && (a.actor.email || a.actor)) || a.user || a.actorEmail || (a.actorId && a.actorId.email); return String(u || '').toLowerCase() === String(filterUser || '').toLowerCase(); }); } arr.sort((a, b) => new Date(b.timestamp || b.time || b.createdAt || 0).getTime() - new Date(a.timestamp || a.time || a.createdAt || 0).getTime()); const makeCsv = (rows) => { const cols = ['timestamp', 'user', 'action', 'entity', 'status', 'details']; const escape = (v) => { if (v === undefined || v === null) return ''; const s = String(v); if (s.includes(',') || s.includes('"') || s.includes('\n')) { return '"' + s.replace(/"/g, '""') + '"'; } return s; }; const header = cols.join(','); const lines = rows.map(r => { const ts = r.timestamp || r.time || r.createdAt || ''; const user = (r.actor && (r.actor.email || r.actor)) || r.user || (r.actorId && r.actorId.email) || ''; const action = r.action || r.type || ''; const entity = r.entity || r.target || r.details || ''; const status = r.status || ''; const details = r.details || ''; return [ts, user, action, entity, status, details].map(escape).join(','); }); return [header, ...lines].join('\n'); }; const csv = makeCsv(arr.slice(0, qLimit)); res.setHeader('Content-Type', 'text/csv'); res.setHeader('Content-Disposition', `attachment; filename="audit-logs-${new Date().toISOString().slice(0,10)}.csv"`); return res.send(csv); } catch (err) { return res.status(500).json({ message: err.message }); } });

// Settings (placeholders)
router.get('/settings', (req, res) => {
  try {
    const settings = readSettings();
    return res.json(settings);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const body = req.body || {};
    const incoming = { security: {} };
    if (body.security) {
      if (body.security.requireMFA !== undefined) incoming.security.requireMFA = !!body.security.requireMFA;
      if (body.security.auditLogging !== undefined) incoming.security.auditLogging = !!body.security.auditLogging;
      if (body.security.sessionTimeoutMinutes !== undefined) {
        const v = Number(body.security.sessionTimeoutMinutes);
        incoming.security.sessionTimeoutMinutes = Number.isFinite(v) && v > 0 ? v : 30;
      }
    }
    const saved = writeSettings(incoming);
    await recordAudit({ actor: req.user || {}, action: 'admin.settings.update', entity: 'settings', status: 'success', details: 'Updated security settings' });
    return res.json(saved);
  } catch (err) {
    await recordAudit({ actor: req.user || {}, action: 'admin.settings.update', entity: 'settings', status: 'failure', details: String(err.message || err) });
    return res.status(500).json({ message: err.message });
  }
});

// Admin password reset (self)
router.post('/password/reset', async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body || {};
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

  const actor = req.user || {};
  const actorEmail = actor.email || actor.username || 'admin@local';

    // Try DB first
    let updated = null;
    try {
      let UserModel = null;
      try { UserModel = require('../models/User'); } catch (e) { UserModel = null; }
      const dbConnected = mongoose && mongoose.connection && mongoose.connection.readyState === 1;
      if (UserModel && actorEmail && dbConnected) {
        const userDoc = await UserModel.findOne({ email: actorEmail });
        if (userDoc) {
          // Verify old password if provided and user has a password set
          if (oldPassword && userDoc.password) {
            const ok = await bcrypt.compare(String(oldPassword), String(userDoc.password));
            if (!ok) {
              await recordAudit({ actor, action: 'admin.password.reset', status: 'failure', details: 'Invalid old password (DB)' });
              return res.status(400).json({ message: 'Current password is incorrect' });
            }
          }
          const hash = await bcrypt.hash(String(newPassword), 10);
          userDoc.password = hash;
          await userDoc.save();
          updated = { id: String(userDoc._id), email: userDoc.email };
          
          // Also update file store to keep them in sync
          try {
            const usersPath = path.join(DATA_DIR, 'users.json');
            if (fs.existsSync(usersPath)) {
              const arr = Array.isArray(safeReadJson(usersPath)) ? safeReadJson(usersPath) : [];
              const fileIdx = arr.findIndex(u => String(u.email || '').toLowerCase() === String(actorEmail || '').toLowerCase());
              if (fileIdx !== -1) {
                arr[fileIdx].password = hash;
                fs.writeFileSync(usersPath, JSON.stringify(arr, null, 2), 'utf8');
              }
            }
          } catch (syncErr) {
            console.warn('Could not sync password to file store', syncErr.message);
          }
        }
      }
    } catch (dbErr) {
      // fallthrough to file-backed
      console.warn('DB password reset failed or unavailable, using file store', dbErr && dbErr.message);
    }

    if (!updated) {
      // file-backed users.json
      const usersPath = path.join(DATA_DIR, 'users.json');
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const arr = Array.isArray(safeReadJson(usersPath)) ? safeReadJson(usersPath) : [];
      let idx = arr.findIndex(u => String(u.email || '').toLowerCase() === String(actorEmail || '').toLowerCase());
      if (idx === -1) {
        // Dev convenience: also try admin@local.com vs admin@local
        if (String(actorEmail).toLowerCase() === 'admin@local') {
          idx = arr.findIndex(u => String(u.email || '').toLowerCase() === 'admin@local.com');
        } else if (String(actorEmail).toLowerCase() === 'admin@local.com') {
          idx = arr.findIndex(u => String(u.email || '').toLowerCase() === 'admin@local');
        }
      }
      const hash = await bcrypt.hash(String(newPassword), 10);
      if (idx === -1) {
        // Create an admin user entry if missing (dev-friendly)
        const newUser = {
          id: `u-${Date.now()}`,
          name: 'Administrator',
          email: actorEmail || 'admin@local',
          role: 'admin',
          roles: ['admin'],
          status: 'active',
          createdAt: new Date().toISOString(),
          password: hash
        };
        arr.unshift(newUser);
        try { fs.writeFileSync(usersPath, JSON.stringify(arr, null, 2), 'utf8'); } catch (e) { return res.status(500).json({ message: 'Failed to persist user file' }); }
        updated = { id: newUser.id, email: newUser.email };
      } else {
        // Verify old password if provided and a hash exists
        if (oldPassword && arr[idx].password) {
          const oldMatch = await bcrypt.compare(String(oldPassword), String(arr[idx].password));
          if (!oldMatch) {
            await recordAudit({ actor, action: 'admin.password.reset', status: 'failure', details: 'Invalid old password (file)' });
            return res.status(400).json({ message: 'Current password is incorrect' });
          }
        }
        arr[idx].password = hash;
        // Also ensure all admin@local variants get updated
        const emailLower = String(actorEmail || '').toLowerCase();
        if (emailLower === 'admin@local' || emailLower === 'admin@local.com') {
          arr.forEach((u, i) => {
            const uEmail = String(u.email || '').toLowerCase();
            if ((uEmail === 'admin@local' || uEmail === 'admin@local.com') && i !== idx) {
              arr[i].password = hash;
            }
          });
        }
        try { fs.writeFileSync(usersPath, JSON.stringify(arr, null, 2), 'utf8'); } catch (e) { return res.status(500).json({ message: 'Failed to persist user file' }); }
        updated = { id: arr[idx].id || arr[idx]._id, email: arr[idx].email };
      }
    }

    await recordAudit({ actor, action: 'admin.password.reset', entity: updated && updated.id, status: 'success', details: 'Self password reset' });
    return res.json({ success: true });
  } catch (err) {
    await recordAudit({ actor: req.user || {}, action: 'admin.password.reset', status: 'failure', details: String(err.message || err) });
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
