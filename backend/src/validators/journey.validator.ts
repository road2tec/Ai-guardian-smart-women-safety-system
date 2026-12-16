import { z } from 'zod';

export const createJourneySchema = z.object({
  originLabel: z.string().trim().max(160).optional(),
  destinationLabel: z.string().trim().min(2, 'Enter a destination').max(160),
  etaMinutes: z.number().int().min(5).max(720),
  checkInGraceMinutes: z.number().int().min(1).max(60).default(5),
  sharedWithContactIds: z.array(z.string().min(1)).max(5).default([]),
});

export const extendJourneySchema = z.object({
  minutes: z.number().int().min(5).max(120).default(10),
});

export type CreateJourneyInput = z.infer<typeof createJourneySchema>;
export type ExtendJourneyInput = z.infer<typeof extendJourneySchema>;
