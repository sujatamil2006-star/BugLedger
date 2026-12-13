const env = require('../config/env');
const { getDatabaseStatus } = require('../config/db');

/**
 * Returns basic API and database readiness information.
 */
function getHealthStatus(_req, res) {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      service: 'bugledger-api',
      environment: env.NODE_ENV,
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString(),
    },
  });
}

module.exports = {
  getHealthStatus,
};
