import { Router } from 'express';
import { isAuthenticated } from '../../lib/auth/authenticated.middleware';
import { requireRole } from '../../lib/auth/role.middleware';
import { IdParams } from '../../lib/id-params';
import { validate } from '../../lib/validation-middleware';
import { add, annulla, completa, detail, list, remove, update } from './assegnazione.controller';
import { CreateAssegnazioneDto, ListAssegnazioniQueryDto, UpdateAssegnazioneDto } from './assegnazione.dto';

const router = Router();
const soloReferente = requireRole('Referente');

router.use(isAuthenticated);

// Lettura e completamento: entrambi i ruoli (il service limita il Dipendente alle sue assegnazioni)
router.get('/', validate(ListAssegnazioniQueryDto, 'query'), list);
router.get('/:id', validate(IdParams, 'params'), detail);
router.put('/:id/completa', validate(IdParams, 'params'), completa);

// Gestione: solo Referente Academy
router.post('/', soloReferente, validate(CreateAssegnazioneDto, 'body'), add);
router.put('/:id', soloReferente, validate(IdParams, 'params'), validate(UpdateAssegnazioneDto, 'body'), update);
router.put('/:id/annulla', soloReferente, validate(IdParams, 'params'), annulla);
router.delete('/:id', soloReferente, validate(IdParams, 'params'), remove);

export default router;
