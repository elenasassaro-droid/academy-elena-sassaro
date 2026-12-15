import { NextFunction, Request, Response } from 'express';

// Errore 400 "generico" con un messaggio a scelta.
// Esempi: throw new BadRequestError('Saldo insufficiente');
//         throw new BadRequestError('IBAN non trovato');
//         throw new BadRequestError('Password attuale errata');
export class BadRequestError extends Error {
  constructor(message: string, name = 'BadRequest') {
    super(message);
    this.name = name;
  }
}

export const badRequestHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof BadRequestError) {
    res.status(400).json({ error: err.name, message: err.message });
  } else {
    next(err);
  }
};
