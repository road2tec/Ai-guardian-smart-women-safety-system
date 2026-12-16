import http from 'node:http';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/db';
import { getEnv } from './config/env';
import { logger } from './config/logger';
import { escalateOverdueJourneys } from './services/journey.service';
import { createSocketServer } from './socket';

async function bootstrap() {
  const env = getEnv();
  await connectDatabase(env.MONGODB_URI);

  const app = createApp();
  const httpServer = http.createServer(app);
  const io = createSocketServer(httpServer);

  httpServer.listen(env.PORT, '0.0.0.0', () => {
    logger.info({ port: env.PORT, env: env.NODE_ENV }, 'AI Guardian backend listening');
  });

  const journeyTimer = setInterval(() => {
    escalateOverdueJourneys().catch(err => {
      logger.error({ err }, 'Journey escalation check failed');
    });
  }, 30_000);

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutting down server...');
    clearInterval(journeyTimer);
    await new Promise<void>(resolve => {
      void io.close(() => {
        httpServer.close(() => resolve());
      });
    });
    await disconnectDatabase();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch(err => {
  logger.error({ err }, 'Failed to start AI Guardian backend');
  process.exit(1);
});
