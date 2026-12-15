import { Router } from 'express';
import authRouter from './auth/auth.router';
import userRouter from './user/user.router';
import corsoRouter from './corso/corso.router';
import assegnazioneRouter from './assegnazione/assegnazione.router';
import statisticheRouter from './statistiche/statistiche.router';

const router = Router();

router.use(authRouter); // /api/register, /api/login, /api/ping
router.use('/users', userRouter); // /api/users, /api/users/me, /api/users/dipendenti
router.use('/corsi', corsoRouter); // catalogo corsi (Referente)
router.use('/assegnazioni-corsi', assegnazioneRouter); // assegnazioni
router.use('/statistiche', statisticheRouter); // riepilogo (Referente)

export default router;
