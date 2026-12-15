import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Ruolo } from '../models/models';

/**
 * Lascia entrare nella pagina solo chi ha il ruolo indicato, gli altri vanno alla dashboard.
 *   { path: 'corsi', canActivate: [roleGuard('Referente')], ... }
 * È solo una comodità per l'utente: la vera protezione è nel backend (requireRole).
 */
export const roleGuard = (ruolo: Ruolo): CanActivateFn => {
  return () => {
    const authSrv = inject(AuthService);
    const router = inject(Router);

    // dopo un refresh l'utente potrebbe non essere ancora caricato: in quel caso lo chiedo al backend
    const user$ = authSrv.currentUser() ? of(authSrv.currentUser()) : authSrv.fetchUser();
    return user$.pipe(
      map((user) => (user?.ruolo === ruolo ? true : router.createUrlTree(['/home']))),
      catchError(() => of(false)), // backend non raggiungibile
    );
  };
};
