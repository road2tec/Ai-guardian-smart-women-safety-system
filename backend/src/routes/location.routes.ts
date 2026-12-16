import { Router } from 'express';
import {
  getActiveLocationSessionHandler,
  startLocationSessionHandler,
  stopLocationSessionHandler,
} from '../controllers/location.controller';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { startLocationSessionSchema } from '../validators/location.validator';

export function createLocationRouter() {
  const router = Router();
  router.use(requireAuth);

  router.post('/sessions', validateBody(startLocationSessionSchema), startLocationSessionHandler);
  router.get('/sessions/active', getActiveLocationSessionHandler);
  router.patch('/sessions/:id/stop', stopLocationSessionHandler);

  return router;
}
