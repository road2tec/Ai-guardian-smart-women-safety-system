import { Router } from 'express';
import { getProfileHandler } from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth';

export function createUserRouter() {
  const router = Router();
  router.get('/profile', requireAuth, getProfileHandler);
  return router;
}
