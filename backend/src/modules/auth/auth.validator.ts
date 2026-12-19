import { body } from 'express-validator';

export const registerRules = [
  body('name').trim().notEmpty().withMessage('Full name is required'),
  body('phone').trim().matches(/^\d{10}$/).withMessage('Enter a valid 10-digit phone number'),
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

export const loginRules = [
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const otpRules = [
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('otp').trim().matches(/^\d{6}$/).withMessage('Enter the 6-digit OTP'),
];

export const resendRules = [
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
];

export const forgotRules = [
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('target').optional().isIn(['customer', 'admin']).withMessage('Invalid reset target'),
];

export const resetRules = [
  body('token').trim().notEmpty().withMessage('Reset token is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];
