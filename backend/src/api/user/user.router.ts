import { Router } from 'express';
import { isAuthenticated } from '../../lib/auth/authenticated.middleware';
import { requireRole } from '../../lib/auth/role.middleware';
import { validate } from '../../lib/validation-middleware';
import { create, listDipendenti, me } from './user.controller';
import { CreateUserDto } from './user.dto';

const router = Router();

router.get('/me', isAuthenticated, me);
router.post('/', isAuthenticated, requireRole('Referente'), validate(CreateUserDto, 'body'), create);
router.get('/dipendenti', isAuthenticated, requireRole('Referente'), listDipendenti);

export default router;
