import { Router } from 'express';
import { assessRiskHandler, assistantChatHandler } from '../controllers/ai.controller';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { assessRiskSchema, assistantChatSchema } from '../validators/ai.validator';

export function createAiRouter() {
  const router = Router();
  router.use(requireAuth);

  router.post('/risk/assess', validateBody(assessRiskSchema), assessRiskHandler);
  router.post('/assistant/chat', validateBody(assistantChatSchema), assistantChatHandler);

  return router;
}
