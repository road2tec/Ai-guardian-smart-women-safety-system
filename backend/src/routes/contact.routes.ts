import { Router } from 'express';
import {
  createContactHandler,
  deleteContactHandler,
  listContactsHandler,
  updateContactHandler,
} from '../controllers/contact.controller';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createContactSchema, updateContactSchema } from '../validators/contact.validator';

export function createContactRouter() {
  const router = Router();
  router.use(requireAuth);

  router.get('/', listContactsHandler);
  router.post('/', validateBody(createContactSchema), createContactHandler);
  router.patch('/:id', validateBody(updateContactSchema), updateContactHandler);
  router.delete('/:id', deleteContactHandler);

  return router;
}
