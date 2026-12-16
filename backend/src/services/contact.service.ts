import { Types } from 'mongoose';
import { TrustedContactModel, type TrustedContactDocument } from '../models';
import { AppError } from '../utils/appError';
import type { CreateContactInput, UpdateContactInput } from '../validators/contact.validator';

const MAX_CONTACTS_PER_USER = 5;

export interface PublicContact {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  relationship: string;
  priority: number;
  isVerified: boolean;
  notifyByPush: boolean;
  notifyBySms: boolean;
  createdAt: string;
}

export function serializeContact(doc: TrustedContactDocument): PublicContact {
  return {
    id: doc._id.toString(),
    name: doc.name,
    phone: doc.phone,
    email: doc.email ?? null,
    relationship: doc.relationship,
    priority: doc.priority,
    isVerified: doc.isVerified,
    notifyByPush: doc.notifyByPush,
    notifyBySms: doc.notifyBySms,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function listContacts(userId: string): Promise<PublicContact[]> {
  const docs = await TrustedContactModel.find({ userId }).sort({ priority: 1, createdAt: 1 });
  return docs.map(serializeContact);
}

export async function createContact(userId: string, input: CreateContactInput): Promise<PublicContact> {
  const count = await TrustedContactModel.countDocuments({ userId });
  if (count >= MAX_CONTACTS_PER_USER) {
    throw new AppError(
      400,
      `You can add up to ${MAX_CONTACTS_PER_USER} trusted contacts.`,
      'MAX_CONTACTS_REACHED',
    );
  }

  const created = await TrustedContactModel.create({
    userId,
    name: input.name,
    phone: input.phone,
    email: input.email ?? null,
    relationship: input.relationship,
    priority: input.priority,
    notifyByPush: input.notifyByPush,
    notifyBySms: input.notifyBySms,
  });

  return serializeContact(created);
}

export async function updateContact(
  userId: string,
  contactId: string,
  input: UpdateContactInput,
): Promise<PublicContact> {
  if (!Types.ObjectId.isValid(contactId)) {
    throw new AppError(404, 'Trusted contact not found.', 'NOT_FOUND');
  }
  const contact = await TrustedContactModel.findOne({ _id: contactId, userId });
  if (!contact) {
    throw new AppError(404, 'Trusted contact not found.', 'NOT_FOUND');
  }

  if (input.name !== undefined) contact.name = input.name;
  if (input.phone !== undefined) contact.phone = input.phone;
  if (input.email !== undefined) contact.email = input.email ?? null;
  if (input.relationship !== undefined) contact.relationship = input.relationship;
  if (input.priority !== undefined) contact.priority = input.priority;
  if (input.notifyByPush !== undefined) contact.notifyByPush = input.notifyByPush;
  if (input.notifyBySms !== undefined) contact.notifyBySms = input.notifyBySms;

  await contact.save();
  return serializeContact(contact);
}

export async function deleteContact(userId: string, contactId: string): Promise<void> {
  if (!Types.ObjectId.isValid(contactId)) {
    throw new AppError(404, 'Trusted contact not found.', 'NOT_FOUND');
  }
  const res = await TrustedContactModel.deleteOne({ _id: contactId, userId });
  if (res.deletedCount === 0) {
    throw new AppError(404, 'Trusted contact not found.', 'NOT_FOUND');
  }
}
