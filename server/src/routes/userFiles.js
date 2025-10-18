const express = require('express');
const router = express.Router();
const UserFile = require('../models/UserFile');
const { authenticate } = require('../middleware/auth');

// List files by kind for the current user
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id || 'anonymous';
    const orgId = req.user?.tenantId || req.organization?.id || 'default';
    const kind = String(req.query.kind || '').toLowerCase(); // 'generated' | 'downloaded' | ''
    const scope = String(req.query.scope || '').toLowerCase(); // 'org' | ''
    const query = scope === 'org' ? { orgId } : { userId };
    if (kind === 'generated' || kind === 'downloaded') query.kind = kind;

    const items = await (UserFile.find ? UserFile.find(query).sort({ createdAt: -1 }).lean() : Promise.resolve([]));
    return res.json({ success: true, data: items });
  } catch (err) {
    console.error('UserFiles list error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch user files' });
  }
});

// Create a new record (e.g., when a file is generated or a download completes)
router.post('/', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id || 'anonymous';
    const { name, type, mime, size, sourceId, kind } = req.body || {};
    if (!name || !kind) return res.status(400).json({ success: false, message: 'name and kind are required' });

    const doc = {
      userId,
      orgId: req.user?.tenantId || req.organization?.id || 'default',
      name,
      type: (type || 'other').toLowerCase(),
      mime: mime || undefined,
      size: Number(size || 0),
      sourceId: sourceId || undefined,
      kind: (kind || 'generated').toLowerCase(),
      createdAt: new Date()
    };

    const created = await (UserFile.create ? UserFile.create(doc) : Promise.resolve(doc));
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    console.error('UserFiles create error:', err);
    return res.status(500).json({ success: false, message: 'Failed to record user file' });
  }
});

// Clear a single record
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id || 'anonymous';
    const id = req.params.id;
    if (!id) return res.status(400).json({ success: false, message: 'id required' });
    const result = await (UserFile.deleteOne ? UserFile.deleteOne({ _id: id, userId }) : Promise.resolve({}));
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error('UserFiles delete error:', err);
    return res.status(500).json({ success: false, message: 'Failed to remove user file' });
  }
});

// Clear all of a kind for current user
router.delete('/', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id || 'anonymous';
    const orgId = req.user?.tenantId || req.organization?.id || 'default';
    const kind = String(req.query.kind || '').toLowerCase();
    const scope = String(req.query.scope || '').toLowerCase();
    const query = scope === 'org' ? { orgId } : { userId };
    if (kind === 'generated' || kind === 'downloaded') query.kind = kind;
    const result = await (UserFile.deleteMany ? UserFile.deleteMany(query) : Promise.resolve({}));
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error('UserFiles bulk delete error:', err);
    return res.status(500).json({ success: false, message: 'Failed to clear user files' });
  }
});

module.exports = router;
