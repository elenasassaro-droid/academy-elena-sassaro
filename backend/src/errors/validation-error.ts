import { ValidationError as OriginalValidationError } from 'class-validator';
import { NextFunction, Request, Response } from 'express';

export class ValidationError extends Error {
  originalErrors: OriginalValidationError[];

  constructor(errors: OriginalValidationError[]) {
    super();
    this.name = 'ValidationError';
    this.message = errors
      .map((error) => Object.values(error.constraints ?? {}).join(', '))
      .join(', ');
    this.originalErrors = errors;
  }
}

export const validationHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ValidationError) {
    res.status(400).json({
      error: err.name,
      message: err.message,
      details: err.originalErrors.map((e) => ({
        property: e.property,
        value: e.value,
        constraints: e.constraints,
      })),
    });
  } else {
    next(err);
  }
};
