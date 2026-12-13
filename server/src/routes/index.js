const express = require('express');
const healthRoutes = require('./health.routes');
const bugRoutes = require('./bug.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/bugs', bugRoutes);

// Future feature routes will be mounted here (e.g., /auth, /projects).

module.exports = router;
