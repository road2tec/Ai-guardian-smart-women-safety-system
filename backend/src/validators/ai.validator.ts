import { z } from 'zod';

export const assessRiskSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  localHour: z.number().int().min(0).max(23),
  isSolo: z.boolean().default(true),
  context: z.string().trim().max(300).optional(),
});

export const assistantChatSchema = z.object({
  message: z.string().trim().min(1, 'Enter a message').max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(1000),
      }),
    )
    .max(20)
    .default([]),
  countryCode: z.string().trim().toUpperCase().min(2).max(5).default('IN'),
});

export type AssessRiskInput = z.infer<typeof assessRiskSchema>;
export type AssistantChatInput = z.infer<typeof assistantChatSchema>;
