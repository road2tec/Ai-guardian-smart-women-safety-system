import pino from 'pino';
import { getEnv } from './env';

export function createLogger() {
  const env = getEnv();
  return pino({
    level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'req.body.password',
        'req.body.newPassword',
        'req.body.otp',
        'req.body.token',
        'req.body.refreshToken',
        'req.body.accessToken',
        'res.headers["set-cookie"]',
      ],
      censor: '[REDACTED]',
    },
  });
}

export const logger = createLogger();
