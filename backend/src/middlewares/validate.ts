import { NextFunction, Request, Response } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { AppError } from '../utils/AppError';

export function validate(chains: ValidationChain[]) {
  return [
    ...chains,
    (req: Request, _res: Response, next: NextFunction): void => {
      const result = validationResult(req);
      if (result.isEmpty()) {
        next();
        return;
      }
      const errors = result.array().map((error) => ({
        field: error.type === 'field' ? error.path : 'body',
        message: error.msg as string,
      }));
      next(new AppError(errors[0]?.message || 'Validation failed', 422, errors));
    },
  ];
}
