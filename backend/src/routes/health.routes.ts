import { Router } from 'express';
import { healthHandler } from '../controllers/health.controller';

export function createHealthRouter() {
  const router = Router();
  router.get('/', healthHandler);
  return router;
}
