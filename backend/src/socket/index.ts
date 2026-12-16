import type { Server as HttpServer } from 'node:http';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import { getEnv } from '../config/env';
import { logger } from '../config/logger';
import { LocationSessionModel } from '../models';
import { recordSessionPoint, stopLocationSession } from '../services/location.service';
import { verifyAccessToken } from '../utils/tokens';
import { setSocketServer } from './hub';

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

  setSocketServer(io);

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

    socket.on('location:join', async (payload: { sessionId?: string }) => {
      if (!userId || !payload?.sessionId) {
        return;
      }
      const session = await LocationSessionModel.findOne({
        _id: payload.sessionId,
        userId,
        isActive: true,
      }).select('_id');
      if (session) {
        void socket.join(`location:${session._id.toString()}`);
      }
    });

    socket.on(
      'location:update',
      async (payload: {
        sessionId?: string;
        lat?: number;
        lng?: number;
        accuracy?: number;
        speed?: number;
        heading?: number;
      }) => {
        if (
          !userId ||
          !payload?.sessionId ||
          typeof payload.lat !== 'number' ||
          typeof payload.lng !== 'number'
        ) {
          return;
        }
        const updated = await recordSessionPoint(userId, payload.sessionId, {
          lat: payload.lat,
          lng: payload.lng,
          accuracy: payload.accuracy,
          speed: payload.speed,
          heading: payload.heading,
        });
        if (updated) {
          io.to(`location:${updated.id}`).emit('location:broadcast', {
            sessionId: updated.id,
            lastLocation: updated.lastLocation,
          });
        }
      },
    );

    socket.on('location:stop', async (payload: { sessionId?: string }) => {
      if (!userId || !payload?.sessionId) {
        return;
      }
      try {
        const stopped = await stopLocationSession(userId, payload.sessionId);
        io.to(`location:${stopped.id}`).emit('location:stopped', { sessionId: stopped.id });
      } catch {
        // Ignore invalid/unauthorized stop events on socket.
      }
    });

    socket.on('disconnect', reason => {
      logger.debug({ userId, socketId: socket.id, reason }, 'Socket disconnected');
    });
  });

  return io;
}
