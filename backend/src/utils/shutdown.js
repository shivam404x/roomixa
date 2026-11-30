import { disconnectDB } from '../config/db.js';

/**
 * Registers idempotent SIGINT/SIGTERM graceful shutdown handlers
 * to drain HTTP requests, close Socket.IO, and disconnect MongoDB cleanly.
 */
export function registerGracefulShutdown(
  server,
  io,
  { disconnect = disconnectDB, onExit = (code) => process.exit(code), attachSignals = true } = {}
) {
  let shuttingDown = false;

  const shutdown = async (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[Shutdown] Received ${signal}, draining connections...`);

    const forceTimer = setTimeout(() => {
      console.error('[Shutdown] Forced exit after 10s timeout');
      onExit(1);
    }, 10000);
    if (typeof forceTimer.unref === 'function') {
      forceTimer.unref();
    }

    try {
      if (io) {
        await new Promise((resolve) => io.close(() => resolve()));
      }
      if (server) {
        await new Promise((resolve) => server.close(() => resolve()));
      }
      await disconnect();
      clearTimeout(forceTimer);
      console.log('[Shutdown] Clean exit complete');
      onExit(0);
    } catch (err) {
      clearTimeout(forceTimer);
      console.error('[Shutdown Error]', err);
      onExit(1);
    }
  };

  if (attachSignals) {
    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
  }

  return shutdown;
}
