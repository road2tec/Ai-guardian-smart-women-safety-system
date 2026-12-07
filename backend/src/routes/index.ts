import { Router } from 'express';
import { createAuthRouter } from './auth.routes';
import { createHealthRouter } from './health.routes';
import { createUserRouter } from './user.routes';

export function createApiRouter() {
  const router = Router();
  router.use('/health', createHealthRouter());
  router.use('/auth', createAuthRouter());
  router.use('/users', createUserRouter());
  return router;
}
