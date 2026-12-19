import { body } from 'express-validator';

export const settingsRules = [
  body('settings').isObject().withMessage('Settings are required'),
  body('settings.store_name').optional().isString().isLength({ max: 120 }),
  body('settings.free_delivery_min').optional().isString().matches(/^\d+$/).withMessage('Free delivery minimum must be a number'),
  body('settings.upi_id').optional().isString(),
  body('settings.upi_qr_url').optional().isString(),
];
