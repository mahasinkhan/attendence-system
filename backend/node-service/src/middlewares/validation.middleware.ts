import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { sendValidationError } from '../utils/response-formatter.util';
import { ValidationError } from '../types/common.types';

/**
 * Validation middleware
 * Checks for validation errors and sends appropriate response
 */
export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Run all validations
    await Promise.all(validations.map((validation) => validation.run(req)));

    // Check for errors
    const errors = validationResult(req);

    if (errors.isEmpty()) {
      return next();
    }

    // Format errors
    const formattedErrors: ValidationError[] = errors.array().map((error: any) => ({
      field: error.path || error.param,
      message: error.msg,
    }));

    // Send validation error response
    sendValidationError(res, formattedErrors);
  };
};

/**
 * Request body validator
 */
export const validateRequest = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errors: ValidationError[] = error.details.map((detail: any) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      sendValidationError(res, errors);
      return;
    }

    next();
  };
};