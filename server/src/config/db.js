const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose.
 * Skips connection if MONGO_URI is not configured so local tooling or unit tests
 * can run without a database instance.
 *
 * @param {string} mongoUri
 * @returns {Promise<typeof mongoose | null>}
 */
async function connectDatabase(mongoUri) {
  if (!mongoUri) {
    console.warn('[db] MONGO_URI is not set. Skipping MongoDB connection.');
    return null;
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri);
  console.log('[db] Connected to MongoDB.');
  return mongoose;
}

/**
 * Gracefully close the active MongoDB connection.
 */
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[db] Disconnected from MongoDB.');
  }
}

/**
 * Return a readable MongoDB connection status for health checks.
 *
 * @returns {string}
 */
function getDatabaseStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return states[mongoose.connection.readyState] || 'unknown';
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
};
