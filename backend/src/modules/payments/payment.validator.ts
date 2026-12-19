import { body } from 'express-validator';

export const createPaymentRules = [body('orderId').trim().notEmpty().withMessage('orderId is required')];

export const verifyPaymentRules = [
  body('orderId').trim().notEmpty().withMessage('orderId is required'),
  body('razorpayOrderId').trim().notEmpty().withMessage('Missing payment verification fields'),
  body('razorpayPaymentId').trim().notEmpty().withMessage('Missing payment verification fields'),
  body('razorpaySignature').trim().notEmpty().withMessage('Missing payment verification fields'),
];
