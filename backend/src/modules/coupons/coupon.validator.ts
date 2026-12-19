import { body } from 'express-validator';

export const couponRules = [
  body('code').trim().notEmpty().withMessage('Code is required'),
  body('type').isIn(['percentage', 'flat']).withMessage('Type must be percentage or flat'),
  body('value').isFloat({ gt: 0 }).withMessage('Value must be greater than zero'),
  body('min_order').optional().isFloat({ min: 0 }).withMessage('Minimum order cannot be negative'),
  body('expiry_date').optional({ nullable: true }).isString(),
  body('usage_limit').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Usage limit must be at least 1'),
  body('is_active').optional().isBoolean(),
];

export const couponUpdateRules = [
  body('code').optional().trim().notEmpty().withMessage('Code is required'),
  body('type').optional().isIn(['percentage', 'flat']).withMessage('Type must be percentage or flat'),
  body('value').optional().isFloat({ gt: 0 }).withMessage('Value must be greater than zero'),
  body('min_order').optional().isFloat({ min: 0 }).withMessage('Minimum order cannot be negative'),
  body('expiry_date').optional({ nullable: true }).isString(),
  body('usage_limit').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Usage limit must be at least 1'),
  body('is_active').optional().isBoolean(),
];

export const validateCouponRules = [
  body('code').trim().notEmpty().withMessage('Enter a coupon code'),
  body('subtotal').isFloat({ min: 0 }).withMessage('Subtotal is required'),
];
