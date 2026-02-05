const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth');

const skillRoutes = require('./skillRoutes');
const logRoutes = require('./logRoutes');
const analyticsRoutes = require('./analyticsRoutes');


// Public Routes (Health Check)
router.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Protected Routes (Apply Auth Middleware)
router.use('/skills', verifyToken, skillRoutes);
router.use('/logs', verifyToken, logRoutes);
router.use('/analytics', verifyToken, analyticsRoutes);
router.use('/todos', verifyToken, require('./todoRoutes'));


module.exports = router;
