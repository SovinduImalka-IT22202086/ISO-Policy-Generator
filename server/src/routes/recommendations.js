const express = require('express');
const router = express.Router();
const controller = require('../controllers/recommendationController');
const { authenticate } = require('../middleware/auth');

// POST /v1/recommendations/run
router.post('/run', authenticate, controller.run);

// GET /v1/recommendations/latest
router.get('/latest', controller.latest);

// GET /v1/recommendations/
router.get('/', controller.list);

module.exports = router;
