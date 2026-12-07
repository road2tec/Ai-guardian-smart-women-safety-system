import { z } from 'zod';

/** Mirrors the backend validators (backend/src/validators) so errors show before a request is sent. */
export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Enter a valid email address')
  .max(254, 'Email is too long');

/** E.164-style: optional +, 10–15 digits. Spaces and dashes are stripped first. */
export const phoneSchema = z
  .string()
  .trim()
  .min(1, 'Mobile number is required')
  .transform(v => v.replace(/[\s-]/g, ''))
  .refine(v => /^\+?[1-9]\d{9,14}$/.test(v), 'Enter a valid mobile number with country code, e.g. +919876543210');

export const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(128, 'Password is too long')
  .regex(/[a-z]/, 'Add a lowercase letter')
  .regex(/[A-Z]/, 'Add an uppercase letter')
  .regex(/\d/, 'Add a number')
  .regex(/[^A-Za-z0-9]/, 'Add a symbol');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Enter your full name')
      .max(80, 'Name is too long')
      .regex(/^[^0-9!@#$%^&*()_+=[\]{};:"\\|<>?/~`]+$/, 'Use letters only'),
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    acceptTerms: z.boolean().refine(v => v, 'Please accept the terms to continue'),
  })
  .refine(d => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterFormInput = z.input<typeof registerSchema>;
export type RegisterForm = z.output<typeof registerSchema>;

/** 0–4 password strength for the meter. */
export function passwordStrength(pw: string): 0 | 1 | 2 | 3 | 4 {
  if (!pw) {
    return 0;
  }
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) && pw.length >= 10) score++;
  return score as 0 | 1 | 2 | 3 | 4;
}
