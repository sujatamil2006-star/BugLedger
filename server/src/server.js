const app = require('./app');
const env = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/db');

let server;

async function startServer() {
  try {
    await connectDatabase(env.MONGO_URI);

    server = app.listen(env.PORT, () => {
      console.log(
        `[server] BugLedger API running on http://localhost:${env.PORT} (${env.NODE_ENV})`
      );
    });
  } catch (error) {
    console.error('[server] Failed to start server:', error);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`[server] Received ${signal}. Shutting down gracefully...`);

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await disconnectDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  console.error('[server] Unhandled rejection:', reason);
  shutdown('unhandledRejection');
});

startServer();
