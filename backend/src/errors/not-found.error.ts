import { NextFunction, Request, Response } from 'express';

export class NotFoundError extends Error {
  constructor(message = 'Entity not found') {
    super(message);
    this.name = 'NotFound';
  }
}

export const notFoundHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof NotFoundError) {
    res.status(404).json({ error: err.name, message: err.message });
  } else {
    next(err);
  }
};
