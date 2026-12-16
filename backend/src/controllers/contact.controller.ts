import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth';
import {
  createContact,
  deleteContact,
  listContacts,
  updateContact,
} from '../services/contact.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/appError';
import type { CreateContactInput, UpdateContactInput } from '../validators/contact.validator';

export async function listContactsHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const contacts = await listContacts(req.userId);
    return sendSuccess(res, { contacts }, 200);
  } catch (err) {
    return next(err);
  }
}

export async function createContactHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const contact = await createContact(req.userId, req.body as CreateContactInput);
    return sendSuccess(res, { contact }, 201, 'Trusted contact added.');
  } catch (err) {
    return next(err);
  }
}

export async function updateContactHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const contact = await updateContact(
      req.userId,
      String(req.params.id),
      req.body as UpdateContactInput,
    );
    return sendSuccess(res, { contact }, 200, 'Trusted contact updated.');
  } catch (err) {
    return next(err);
  }
}

export async function deleteContactHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    await deleteContact(req.userId, String(req.params.id));
    return sendSuccess(res, { deleted: true }, 200, 'Trusted contact removed.');
  } catch (err) {
    return next(err);
  }
}
