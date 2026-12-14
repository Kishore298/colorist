import http from 'http';
import { createApp } from './app.js';
import { initSocketServer } from './services/socketService.js';
import { connectDatabase } from './utils/db.js';
import { assertRequiredEnv, env } from './utils/env.js';
import dns from 'dns';

// Configure DNS to resolve MongoDB Atlas SRV records reliably
try {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
} catch (err) {
  // Keep system DNS if setting custom servers fails
}

async function start() {
  assertRequiredEnv(['mongodbUri', 'jwtSecret']);
  await connectDatabase();
  console.log('[DB] Connected to MongoDB');

  const app = createApp();
  const httpServer = http.createServer(app);
  initSocketServer(httpServer);

  httpServer.listen(env.port, () => {
    console.log(`[Server] Running in ${env.nodeEnv} mode on port ${env.port}`);
  });
}

start().catch((err) => {
  console.error('[Startup Error]', err.message);
  process.exit(1);
});
