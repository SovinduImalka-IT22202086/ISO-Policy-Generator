const express = require('express');
const router = express.Router();
const controller = require('../controllers/templateController');
const { authenticate } = require('../middleware/auth');
const requireRole = require('../middleware/rbac');

// GET /v1/templates/ - list
router.get('/', controller.list);

// GET /v1/templates/:id - get by id
router.get('/:id', controller.getById);

// POST /v1/templates/ - create
// Create/update/delete require admin/owner
router.post('/', authenticate, requireRole(['admin','owner']), controller.create);

// PUT /v1/templates/:id - update
router.put('/:id', authenticate, requireRole(['admin','owner']), controller.update);

// DELETE /v1/templates/:id - delete
router.delete('/:id', authenticate, requireRole(['admin','owner']), controller.delete);

module.exports = router;
