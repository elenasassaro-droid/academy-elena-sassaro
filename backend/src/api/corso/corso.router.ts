import { Router } from 'express';
import { isAuthenticated } from '../../lib/auth/authenticated.middleware';
import { requireRole } from '../../lib/auth/role.middleware';
import { IdParams } from '../../lib/id-params';
import { validate } from '../../lib/validation-middleware';
import { add, detail, disattiva, list, remove, update } from './corso.controller';
import { CreateCorsoDto, ListCorsiQueryDto, UpdateCorsoDto } from './corso.dto';

const router = Router();

// Il catalogo lo gestisce solo il Referente Academy.
// (Il Dipendente vede i dati del corso dentro le sue assegnazioni.)
router.use(isAuthenticated, requireRole('Referente'));

router.get('/', validate(ListCorsiQueryDto, 'query'), list);
router.get('/:id', validate(IdParams, 'params'), detail);
router.post('/', validate(CreateCorsoDto, 'body'), add);
router.put('/:id', validate(IdParams, 'params'), validate(UpdateCorsoDto, 'body'), update);
router.put('/:id/disattiva', validate(IdParams, 'params'), disattiva);
router.delete('/:id', validate(IdParams, 'params'), remove);

export default router;
