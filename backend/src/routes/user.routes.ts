import { Router } from 'express';
import {
  getProfileHandler,
  registerFcmTokenHandler,
  updateProfileHandler,
} from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { fcmTokenBodySchema, updateProfileBodySchema } from '../validators/auth.validator';

export function createUserRouter() {
  const router = Router();
  router.get('/profile', requireAuth, getProfileHandler);
  router.patch('/profile', requireAuth, validateBody(updateProfileBodySchema), updateProfileHandler);
  router.post('/fcm-token', requireAuth, validateBody(fcmTokenBodySchema), registerFcmTokenHandler);
  return router;
}
