import http from 'http';
import mongoose from 'mongoose';
import { Server as SocketIOServer } from 'socket.io';
import { env } from '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { registerChatSocket } from '../src/socket/chatSocket.js';

let connectPromise = null;

async function ensureDbConnected() {
  if (mongoose.connection.readyState === 1) return;
  if (!connectPromise) {
    connectPromise = connectDB().catch((err) => {
      connectPromise = null;
      throw err;
    });
  }
  await connectPromise;
}

const app = createApp();

const server = http.createServer(async (req, res) => {
  const pathOnly = (req.url || '').split('?')[0];
  if (pathOnly === '/health' || pathOnly === '/api/health') {
    if (env.mongodbUri && mongoose.connection.readyState !== 1) {
      await ensureDbConnected().catch(() => {});
    }
    return app(req, res);
  }

  try {
    await ensureDbConnected();
    return app(req, res);
  } catch (err) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({
        success: false,
        message:
          err?.message ||
          'Database connection is not configured. Set MONGODB_URI in environment settings.',
      })
    );
  }
});

const io = new SocketIOServer(server, {
  cors: {
    origin: env.clientOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

io.use(async (_socket, next) => {
  try {
    await ensureDbConnected();
    next();
  } catch (err) {
    next(new Error(err?.message || 'Database unavailable'));
  }
});

app.set('io', io);
registerChatSocket(io);

export default server;
