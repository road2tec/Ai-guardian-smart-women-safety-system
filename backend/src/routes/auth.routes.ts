import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getEnv } from '../config/env';
import {
  forgotPasswordHandler,
  loginHandler,
  logoutHandler,
  refreshHandler,
  registerHandler,
  resetPasswordHandler,
  verifyOtpHandler,
} from '../controllers/auth.controller';
import { validateBody } from '../middleware/validate';
import {
  forgotPasswordBodySchema,
  loginBodySchema,
  logoutBodySchema,
  refreshBodySchema,
  registerBodySchema,
  resetPasswordBodySchema,
  verifyOtpBodySchema,
} from '../validators/auth.validator';

export function createAuthRouter() {
  const router = Router();
  const env = getEnv();

  const authLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.AUTH_RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      code: 'RATE_LIMITED',
      message: 'Too many authentication attempts. Please wait a few minutes and try again.',
    },
  });

  router.post('/register', authLimiter, validateBody(registerBodySchema), registerHandler);
  router.post('/login', authLimiter, validateBody(loginBodySchema), loginHandler);
  router.post('/refresh', authLimiter, validateBody(refreshBodySchema), refreshHandler);
  router.post('/logout', validateBody(logoutBodySchema), logoutHandler);
  router.post('/forgot-password', authLimiter, validateBody(forgotPasswordBodySchema), forgotPasswordHandler);
  router.post('/verify-otp', authLimiter, validateBody(verifyOtpBodySchema), verifyOtpHandler);
  router.post('/reset-password', authLimiter, validateBody(resetPasswordBodySchema), resetPasswordHandler);

  return router;
}
