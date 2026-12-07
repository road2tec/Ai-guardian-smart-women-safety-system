import { z } from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Enter a valid email address')
  .max(254, 'Email is too long')
  .transform(v => v.toLowerCase());

export const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Mobile number is required')
  .transform(v => v.replace(/[\s-]/g, ''))
  .refine(
    v => /^\+?[1-9]\d{9,14}$/.test(v),
    'Enter a valid mobile number with country code, e.g. +919876543210',
  );

export const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(128, 'Password is too long')
  .regex(/[a-z]/, 'Add a lowercase letter')
  .regex(/[A-Z]/, 'Add an uppercase letter')
  .regex(/\d/, 'Add a number')
  .regex(/[^A-Za-z0-9]/, 'Add a symbol');

export const registerBodySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter your full name')
    .max(80, 'Name is too long')
    .regex(/^[^0-9!@#$%^&*()_+=[\]{};:"\\|<>?/~`]+$/, 'Use letters only'),
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
});

export const loginBodySchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required').max(128, 'Password is too long'),
});

export const refreshBodySchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const logoutBodySchema = z.object({
  refreshToken: z.string().min(1).optional(),
});

export type RegisterInput = z.infer<typeof registerBodySchema>;
export type LoginInput = z.infer<typeof loginBodySchema>;
export type RefreshInput = z.infer<typeof refreshBodySchema>;
export type LogoutInput = z.infer<typeof logoutBodySchema>;
