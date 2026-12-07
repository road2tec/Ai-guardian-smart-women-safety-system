import type { Server as HttpServer } from 'node:http';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import { getEnv } from '../config/env';
import { logger } from '../config/logger';
import { verifyAccessToken } from '../utils/tokens';

interface AuthenticatedSocket extends Socket {
  data: {
    userId?: string;
    email?: string;
  };
}

export function createSocketServer(httpServer: HttpServer): SocketIOServer {
  const env = getEnv();

  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.corsOrigins.length > 0 ? env.corsOrigins : false,
      credentials: true,
    },
  });

  io.use((socket: AuthenticatedSocket, next) => {
    const authToken =
      typeof socket.handshake.auth?.token === 'string'
        ? socket.handshake.auth.token
        : typeof socket.handshake.headers.authorization === 'string' &&
            socket.handshake.headers.authorization.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.slice('Bearer '.length).trim()
          : null;

    if (!authToken) {
      return next(new Error('Unauthorized: missing token'));
    }

    try {
      const claims = verifyAccessToken(authToken);
      socket.data.userId = claims.sub;
      socket.data.email = claims.email;
      return next();
    } catch {
      return next(new Error('Unauthorized: invalid or expired token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.data.userId;
    if (userId) {
      void socket.join(`user:${userId}`);
      logger.debug({ userId, socketId: socket.id }, 'Socket connected');
    }

    socket.on('disconnect', reason => {
      logger.debug({ userId, socketId: socket.id, reason }, 'Socket disconnected');
    });
  });

  return io;
}
