import type { Request, Response } from 'express';
import { isDatabaseConnected } from '../config/db';
import { sendSuccess } from '../utils/apiResponse';

export function healthHandler(_req: Request, res: Response) {
  const dbConnected = isDatabaseConnected();
  return sendSuccess(
    res,
    {
      status: dbConnected ? 'ok' : 'degraded',
      database: dbConnected ? 'connected' : 'disconnected',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    dbConnected ? 200 : 503,
  );
}
