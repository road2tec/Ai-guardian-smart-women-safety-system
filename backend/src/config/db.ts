import mongoose from 'mongoose';
import { getEnv } from './env';
import { logger } from './logger';

export async function connectDatabase(uri?: string): Promise<typeof mongoose> {
  const targetUri = uri ?? getEnv().MONGODB_URI;
  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(targetUri, {
    serverSelectionTimeoutMS: 10000,
  });

  logger.info({ dbName: conn.connection.name }, 'Connected to MongoDB');
  return conn;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('Disconnected from MongoDB');
  }
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
