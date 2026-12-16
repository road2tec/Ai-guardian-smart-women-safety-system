import { z } from 'zod';

export const geoPointInputSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  accuracy: z.number().min(0).max(50000).optional(),
});

export const triggerSosSchema = z.object({
  triggerSource: z.enum(['manual', 'voice', 'journey_overdue']).default('manual'),
  initialLocation: geoPointInputSchema.optional(),
  consentForLiveLocation: z.boolean().default(false),
  notes: z.string().trim().max(500).optional(),
});

export const resolveSosSchema = z.object({
  notes: z.string().trim().max(500).optional(),
});

export type TriggerSosInput = z.infer<typeof triggerSosSchema>;
export type ResolveSosInput = z.infer<typeof resolveSosSchema>;
