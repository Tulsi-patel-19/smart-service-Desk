const express = require('express');
const { testConnection } = require('../config/db');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    message: 'Smart Service Desk backend is running',
    timestamp: new Date().toISOString(),
  });
});

router.get('/db', async (req, res) => {
  try {
    await testConnection();
    return res.status(200).json({
      success: true,
      status: 'ok',
      database: 'connected',
      message: 'MySQL database connection is healthy',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[DB Health Check Error]', error.code || 'UNKNOWN', error.message);
    return res.status(503).json({
      success: false,
      status: 'error',
      database: 'disconnected',
      message: 'Database connection failed',
      timestamp: new Date().toISOString(),
    });
  }
});

module.exports = router;
