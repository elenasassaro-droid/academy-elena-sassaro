import { NextFunction, Response } from 'express';
import { NotFoundError } from '../../errors';
import { IdParams } from '../../lib/id-params';
import { TypedRequest } from '../../lib/typed-request';
import { CreateCorsoDto, ListCorsiQueryDto, UpdateCorsoDto } from './corso.dto';
import corsoSrv from './corso.service';

// GET /api/corsi?categoria=&attivo=
export const list = async (req: TypedRequest<unknown, ListCorsiQueryDto>, res: Response, next: NextFunction) => {
  try {
    res.json(await corsoSrv.find(req.query));
  } catch (err) {
    next(err);
  }
};

// GET /api/corsi/:id
export const detail = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
  try {
    const corso = await corsoSrv.getById(req.params.id);
    if (!corso) throw new NotFoundError('Corso non trovato');
    res.json(corso);
  } catch (err) {
    next(err);
  }
};

// POST /api/corsi
export const add = async (req: TypedRequest<CreateCorsoDto>, res: Response, next: NextFunction) => {
  try {
    res.status(201).json(await corsoSrv.add(req.body));
  } catch (err) {
    next(err);
  }
};

// PUT /api/corsi/:id
export const update = async (req: TypedRequest<UpdateCorsoDto, unknown, IdParams>, res: Response, next: NextFunction) => {
  try {
    const corso = await corsoSrv.update(req.params.id, req.body);
    if (!corso) throw new NotFoundError('Corso non trovato');
    res.json(corso);
  } catch (err) {
    next(err);
  }
};

// PUT /api/corsi/:id/disattiva
export const disattiva = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
  try {
    const corso = await corsoSrv.disattiva(req.params.id);
    if (!corso) throw new NotFoundError('Corso non trovato');
    res.json(corso);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/corsi/:id
export const remove = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
  try {
    const corso = await corsoSrv.remove(req.params.id);
    if (!corso) throw new NotFoundError('Corso non trovato');
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
};
