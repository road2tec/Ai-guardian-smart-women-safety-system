import { Router } from 'express';
import {
  checkInJourneyHandler,
  completeJourneyHandler,
  createJourneyHandler,
  extendJourneyHandler,
  getActiveJourneyHandler,
  getJourneyHistoryHandler,
} from '../controllers/journey.controller';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createJourneySchema, extendJourneySchema } from '../validators/journey.validator';

export function createJourneyRouter() {
  const router = Router();
  router.use(requireAuth);

  router.post('/', validateBody(createJourneySchema), createJourneyHandler);
  router.get('/active', getActiveJourneyHandler);
  router.get('/history', getJourneyHistoryHandler);
  router.patch('/:id/checkin', checkInJourneyHandler);
  router.patch('/:id/extend', validateBody(extendJourneySchema), extendJourneyHandler);
  router.patch('/:id/complete', completeJourneyHandler);

  return router;
}
