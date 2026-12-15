import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { JwtService } from '../services/jwt.service';

// Aggiunge "Authorization: Bearer <token>" a tutte le chiamate HTTP
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(JwtService).getToken();
  if (!token) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
