import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';

function containsOperator(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(containsOperator);
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).some(
      ([key, nested]) => key.startsWith('$') || key.includes('.') || containsOperator(nested),
    );
  }
  return false;
}

export function sanitizeInput(req: Request, _res: Response, next: NextFunction): void {
  if (containsOperator(req.body) || containsOperator(req.query) || containsOperator(req.params)) {
    next(new AppError('Invalid request payload', 400));
    return;
  }
  next();
}
