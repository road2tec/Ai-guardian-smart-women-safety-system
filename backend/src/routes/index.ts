import { Router } from 'express';
import { createAiRouter } from './ai.routes';
import { createAuthRouter } from './auth.routes';
import { createContactRouter } from './contact.routes';
import { createHealthRouter } from './health.routes';
import { createJourneyRouter } from './journey.routes';
import { createLocationRouter } from './location.routes';
import { createSosRouter } from './sos.routes';
import { createUserRouter } from './user.routes';

export function createApiRouter() {
  const router = Router();
  router.use('/health', createHealthRouter());
  router.use('/auth', createAuthRouter());
  router.use('/users', createUserRouter());
  router.use('/contacts', createContactRouter());
  router.use('/sos', createSosRouter());
  router.use('/location', createLocationRouter());
  router.use('/journeys', createJourneyRouter());
  router.use('/ai', createAiRouter());
  return router;
}
