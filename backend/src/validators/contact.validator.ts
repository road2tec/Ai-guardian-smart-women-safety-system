import { z } from 'zod';
import { emailSchema, phoneSchema } from './auth.validator';

export const createContactSchema = z.object({
  name: z.string().trim().min(2, 'Enter contact name').max(60, 'Name is too long'),
  phone: phoneSchema,
  email: emailSchema.optional().or(z.literal('')).transform(v => (v ? v : undefined)),
  relationship: z
    .enum(['Family', 'Friend', 'Partner', 'Colleague', 'Other'])
    .default('Family'),
  priority: z.number().int().min(1).max(5).default(1),
  notifyBySms: z.boolean().default(true),
  notifyByPush: z.boolean().default(true),
});

export const updateContactSchema = createContactSchema.partial();

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
