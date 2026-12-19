import { body } from 'express-validator';

export const productRules = [
  body('name_en').trim().notEmpty().withMessage('Name is required'),
  body('name_hi').optional().isString(),
  body('description_en').optional().isString(),
  body('description_hi').optional().isString(),
  body('category').optional().trim().notEmpty().withMessage('Category is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be zero or more'),
  body('mrp').isFloat({ min: 0 }).withMessage('MRP must be zero or more'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be zero or more'),
  body('images').optional().isArray().withMessage('Images must be a list'),
  body('benefits').optional().isArray().withMessage('Benefits must be a list'),
  body('is_active').optional().isBoolean().withMessage('Active flag must be true or false'),
];

export const productUpdateRules = [
  body('name_en').optional().trim().notEmpty().withMessage('Name is required'),
  body('name_hi').optional().isString(),
  body('description_en').optional().isString(),
  body('description_hi').optional().isString(),
  body('category').optional().trim().notEmpty(),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be zero or more'),
  body('mrp').optional().isFloat({ min: 0 }).withMessage('MRP must be zero or more'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be zero or more'),
  body('images').optional().isArray(),
  body('benefits').optional().isArray(),
  body('is_active').optional().isBoolean(),
];
