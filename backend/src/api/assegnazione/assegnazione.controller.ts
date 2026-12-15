import { NextFunction, Response } from 'express';
import { NotFoundError } from '../../errors';
import { IdParams } from '../../lib/id-params';
import { TypedRequest } from '../../lib/typed-request';
import { CreateAssegnazioneDto, ListAssegnazioniQueryDto, UpdateAssegnazioneDto } from './assegnazione.dto';
import assegnazioneSrv from './assegnazione.service';

// GET /api/assegnazioni-corsi?stato=&categoria=&corso=&dipendente=&scadenzaEntro=
export const list = async (req: TypedRequest<unknown, ListAssegnazioniQueryDto>, res: Response, next: NextFunction) => {
  try {
    res.json(await assegnazioneSrv.find(req.user!, req.query));
  } catch (err) {
    next(err);
  }
};

// GET /api/assegnazioni-corsi/:id
export const detail = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
  try {
    const ass = await assegnazioneSrv.getById(req.params.id, req.user!);
    if (!ass) throw new NotFoundError('Assegnazione non trovata');
    res.json(ass);
  } catch (err) {
    next(err);
  }
};

// POST /api/assegnazioni-corsi  (Referente)
export const add = async (req: TypedRequest<CreateAssegnazioneDto>, res: Response, next: NextFunction) => {
  try {
    res.status(201).json(await assegnazioneSrv.add(req.body));
  } catch (err) {
    next(err);
  }
};

// PUT /api/assegnazioni-corsi/:id  (Referente)
export const update = async (req: TypedRequest<UpdateAssegnazioneDto, unknown, IdParams>, res: Response, next: NextFunction) => {
  try {
    res.json(await assegnazioneSrv.update(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
};

// PUT /api/assegnazioni-corsi/:id/completa  (Dipendente: solo le sue; Referente: tutte)
export const completa = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
  try {
    res.json(await assegnazioneSrv.completa(req.params.id, req.user!));
  } catch (err) {
    next(err);
  }
};

// PUT /api/assegnazioni-corsi/:id/annulla  (Referente)
export const annulla = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
  try {
    res.json(await assegnazioneSrv.annulla(req.params.id));
  } catch (err) {
    next(err);
  }
};

// DELETE /api/assegnazioni-corsi/:id  (Referente)
export const remove = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response, next: NextFunction) => {
  try {
    const ass = await assegnazioneSrv.remove(req.params.id);
    if (!ass) throw new NotFoundError('Assegnazione non trovata');
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
};
