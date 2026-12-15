import { NextFunction, Request, Response } from 'express';
import { TypedRequest } from '../../lib/typed-request';
import { CreateUserDto } from './user.dto';
import userSrv from './user.service';

// GET /api/users/me  -> utente loggato (lo mette passport in req.user)
export const me = async (req: Request, res: Response, next: NextFunction) => {
  res.json(req.user);
};

// POST /api/users  -> solo Referente: crea un utente scegliendo il ruolo
export const create = async (req: TypedRequest<CreateUserDto>, res: Response, next: NextFunction) => {
  try {
    const { email, password, firstName, lastName, ruolo } = req.body;
    const newUser = await userSrv.add({ firstName, lastName, ruolo }, { email, password });
    res.status(201).json(newUser);
  } catch (err) {
    next(err); // email già usata -> 400
  }
};

// GET /api/users/dipendenti  -> solo Referente
export const listDipendenti = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await userSrv.listDipendenti());
  } catch (err) {
    next(err);
  }
};
