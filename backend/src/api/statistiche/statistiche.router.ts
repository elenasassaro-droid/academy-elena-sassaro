import { NextFunction, Response, Router } from 'express';
import { isAuthenticated } from '../../lib/auth/authenticated.middleware';
import { requireRole } from '../../lib/auth/role.middleware';
import { TypedRequest } from '../../lib/typed-request';
import { validate } from '../../lib/validation-middleware';
import { StatisticheQueryDto } from './statistiche.dto';
import statisticheSrv from './statistiche.service';

const router = Router();

// GET /api/statistiche/academy?mese=&categoria=&dipendente=  (solo Referente)
// Un solo endpoint: il controller è scritto qui direttamente per semplicità
router.get(
  '/academy',
  isAuthenticated,
  requireRole('Referente'),
  validate(StatisticheQueryDto, 'query'),
  async (req: TypedRequest<unknown, StatisticheQueryDto>, res: Response, next: NextFunction) => {
    try {
      res.json(await statisticheSrv.academy(req.query));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
