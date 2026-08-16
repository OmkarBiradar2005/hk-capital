const express = require('express');
const router = express.Router();
const { sendSuccess } = require('../utils/response');

// GET /api/health — server health check
router.get('/', (req, res) => {
  sendSuccess(res, 200, 'HK Capital API is running', {
    status: 'ok',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

module.exports = router;
