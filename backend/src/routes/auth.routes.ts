import { Router } from 'express';
import { z } from 'zod';
import * as authCtrl from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/validate';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  phone: z.string().optional(),
  company_name: z.string().optional(),
  customer_type: z.enum(['retail', 'dealer', 'oem', 'project']).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  type: z.enum(['customer', 'admin']).optional(),
});

router.post('/register', authRateLimiter, validateBody(registerSchema), authCtrl.register);
router.post('/login', authRateLimiter, validateBody(loginSchema), authCtrl.login);
router.post('/logout', authMiddleware, authCtrl.logout);
router.post('/refresh-token', authCtrl.refreshToken);
router.post('/request-otp', authRateLimiter, validateBody(z.object({ email: z.string().email() })), authCtrl.requestOtp);
router.post('/verify-otp', validateBody(z.object({ email: z.string().email(), otp: z.string().length(6) })), authCtrl.verifyOtp);

export default router;
