import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from './config/env.js';
import { connectDB, isUsingInMemoryDb } from './config/db.js';
import { createApp } from './app.js';
import { registerChatSocket } from './socket/chatSocket.js';
import { seedDatabase, syncCanonicalSocieties } from './utils/seedData.js';
import { registerGracefulShutdown } from './utils/shutdown.js';

async function bootstrap() {
  if (env.nodeEnv === 'production' && !env.mongodbUri && !env.useInMemoryDb) {
    console.warn(
      '[DB Warning] MONGODB_URI is not set. Server will boot for /health checks; add MONGODB_URI in Render Environment to enable persistence.'
    );
  } else {
    await connectDB();
    try {
      const syncRes = await syncCanonicalSocieties();
      if (syncRes.upserted > 0) {
        console.log(
          `[Societies] Synced ${syncRes.upserted} canonical societies (total catalog: ${syncRes.totalCatalog})`
        );
      }
    } catch (err) {
      console.warn('[Societies Sync Warning]', err.message);
    }
  }

  if (isUsingInMemoryDb() && env.nodeEnv !== 'production') {
    const seedRes = await seedDatabase();
    console.log('[Seed] In-memory DB initialized:', seedRes);
  }

  const app = createApp();
  const server = http.createServer(app);

  const io = new SocketIOServer(server, {
    cors: {
      origin: env.clientOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  app.set('io', io);
  registerChatSocket(io);

  server.listen(env.port, '0.0.0.0', () => {
    console.log(`[Server] ROOMIXA API & Socket.IO listening on http://0.0.0.0:${env.port}`);
  });

  const shutdown = registerGracefulShutdown(server, io);

  process.on('unhandledRejection', (reason) => {
    console.error('[UnhandledRejection]', reason);
    shutdown('unhandledRejection');
  });

  process.on('uncaughtException', (err) => {
    console.error('[UncaughtException]', err);
    shutdown('uncaughtException');
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Failed]', err);
  process.exit(1);
});
