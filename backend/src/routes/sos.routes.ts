import { Router } from 'express';
import {
  getActiveSosHandler,
  getSosHistoryHandler,
  resolveSosHandler,
  triggerSosHandler,
} from '../controllers/sos.controller';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { resolveSosSchema, triggerSosSchema } from '../validators/sos.validator';

export function createSosRouter() {
  const router = Router();
  router.use(requireAuth);

  router.post('/trigger', validateBody(triggerSosSchema), triggerSosHandler);
  router.get('/active', getActiveSosHandler);
  router.patch('/:id/resolve', validateBody(resolveSosSchema), resolveSosHandler);
  router.get('/history', getSosHistoryHandler);

  return router;
}
