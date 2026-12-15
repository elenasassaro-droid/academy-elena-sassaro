import { NextFunction, Request, Response } from 'express';
import { Ruolo } from '../../api/user/user.entity';

/**
 * Da mettere DOPO isAuthenticated: lascia passare solo gli utenti con il ruolo indicato.
 *   router.post('/', isAuthenticated, requireRole('Referente'), controller)
 * Se il ruolo non va bene risponde 403 (Forbidden): sei loggato ma non hai il permesso.
 */
export const requireRole = (ruolo: Ruolo) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.ruolo !== ruolo) {
      res.status(403).json({ error: 'Forbidden', message: 'Operazione non consentita per il tuo ruolo' });
      return;
    }
    next();
  };
};
