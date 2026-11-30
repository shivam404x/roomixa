import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from './config/env.js';
import { connectDB, isUsingInMemoryDb } from './config/db.js';
import { createApp } from './app.js';
import { registerChatSocket } from './socket/chatSocket.js';
import { seedDatabase } from './utils/seedData.js';
import { registerGracefulShutdown } from './utils/shutdown.js';

async function bootstrap() {
  await connectDB();

  if (isUsingInMemoryDb() && env.nodeEnv !== 'production') {
    const seedRes = await seedDatabase();
    console.log('[Seed] In-memory DB initialized:', seedRes);
  }

  const app = createApp();
  const server = http.createServer(app);

  const io = new SocketIOServer(server, {
    cors: {
      origin: env.clientUrl.split(',').map((o) => o.trim()),
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  app.set('io', io);
  registerChatSocket(io);

  server.listen(env.port, () => {
    console.log(`[Server] ROOMIXA API & Socket.IO listening on http://localhost:${env.port}`);
  });

  registerGracefulShutdown(server, io);
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Failed]', err);
  process.exit(1);
});
