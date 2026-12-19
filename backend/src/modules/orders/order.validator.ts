import { body } from 'express-validator';
import { FULFILLMENT_STATUSES } from '../../constants';

export const createOrderRules = [
  body('items').isArray({ min: 1 }).withMessage('Your cart is empty'),
  body('items.*.product_id').trim().notEmpty().withMessage('Each item needs a product'),
  body('items.*.qty').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('coupon_code').optional({ nullable: true }).isString(),
  body('customer_info.name').trim().notEmpty().withMessage('Full name is required'),
  body('customer_info.phone').trim().matches(/^\d{10}$/).withMessage('Please enter a valid 10-digit phone number'),
  body('customer_info.email').optional({ nullable: true }).isString(),
  body('customer_info.address').trim().notEmpty().withMessage('Address is required'),
  body('customer_info.pincode').trim().matches(/^\d{6}$/).withMessage('Enter a valid 6-digit pincode'),
  body('customer_info.city').trim().notEmpty().withMessage('City is required'),
  body('customer_info.state').trim().notEmpty().withMessage('State is required'),
];

export const statusRules = [
  body('status').isIn(FULFILLMENT_STATUSES as unknown as string[]).withMessage('Choose a valid order status'),
  body('note').optional().isString().isLength({ max: 500 }).withMessage('Note is too long'),
];
