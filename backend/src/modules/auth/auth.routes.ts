import { Router } from 'express';
import { authLimiter } from '../../middlewares/rateLimit';
import { requireAuth } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import * as controller from './auth.controller';
import { forgotRules, loginRules, otpRules, registerRules, resendRules, resetRules } from './auth.validator';

const router = Router();

router.post('/register', authLimiter, validate(registerRules), controller.register);
router.post('/verify-otp', authLimiter, validate(otpRules), controller.verifyOtp);
router.post('/resend-otp', authLimiter, validate(resendRules), controller.resendOtp);
router.post('/login', authLimiter, validate(loginRules), controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', controller.logout);
router.get('/me', requireAuth, controller.me);
router.post('/forgot-password', authLimiter, validate(forgotRules), controller.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetRules), controller.resetPassword);

export default router;
