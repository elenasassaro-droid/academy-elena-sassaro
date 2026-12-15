import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { JwtService } from '../services/jwt.service';

/**
 * Protegge le pagine riservate. Funziona anche dopo un refresh:
 * se c'è un token ma l'utente non è ancora caricato, aspetta /api/users/me.
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authSrv = inject(AuthService);
  const jwtSrv = inject(JwtService);
  const router = inject(Router);
  const toLogin = router.createUrlTree(['/login'], { queryParams: { dest: state.url } });

  if (authSrv.isAuthenticated()) return true;
  if (!jwtSrv.hasToken()) return toLogin;

  return authSrv.fetchUser().pipe(
    map((user) => (user ? true : toLogin)),
    catchError(() => of(false)), // backend non raggiungibile: non esco dall'account
  );
};

/** Per login e registrazione: se sei già loggato ti manda alla home */
export const guestGuard: CanActivateFn = () => {
  const jwtSrv = inject(JwtService);
  const router = inject(Router);
  return jwtSrv.hasToken() ? router.createUrlTree(['/home']) : true;
};
