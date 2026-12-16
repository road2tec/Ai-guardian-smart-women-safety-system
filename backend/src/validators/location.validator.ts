import { z } from 'zod';

export const startLocationSessionSchema = z.object({
  consentGranted: z.boolean(),
  durationMinutes: z.number().int().min(5).max(720).nullable().default(30),
  sharedWithContactIds: z.array(z.string().min(1)).max(5).default([]),
  sosEventId: z.string().min(1).optional(),
  initialLocation: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      accuracy: z.number().min(0).optional(),
      speed: z.number().min(0).optional(),
      heading: z.number().min(0).max(360).optional(),
    })
    .optional(),
});

export type StartLocationSessionInput = z.infer<typeof startLocationSessionSchema>;
