import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import { JwtService } from './jwt.service';
import { LoginResponse, RegisterData, User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private jwtSrv = inject(JwtService);
  private router = inject(Router);

  private _currentUser = signal<User | null>(null);
  currentUser = this._currentUser.asReadonly();
  isAuthenticated = computed(() => !!this._currentUser());

  constructor() {
    // al refresh della pagina, se c'è un token, ricarico l'utente
    if (this.jwtSrv.hasToken()) {
      this.fetchUser().subscribe({ error: () => {} }); // backend spento: resto loggata, riprova al prossimo refresh
    }
  }

  /**
   * Chiede al backend chi è l'utente del token.
   * Cancella il token solo se il backend risponde 401 (token scaduto o non valido).
   * Se il backend è spento o si sta riavviando, il token resta: non perdo il login.
   */
  fetchUser(): Observable<User | null> {
    return this.http.get<User>('/api/users/me').pipe(
      catchError((err) => {
        if (err.status === 401) {
          this.jwtSrv.removeToken();
          return of(null);
        }
        return throwError(() => err);
      }),
      tap((user) => this._currentUser.set(user)),
    );
  }

  login(email: string, password: string): Observable<User> {
    return this.http.post<LoginResponse>('/api/login', { email, password }).pipe(
      tap((res) => this.jwtSrv.setToken(res.token)),
      map((res) => res.user),
      tap((user) => this._currentUser.set(user)),
    );
  }

  register(data: RegisterData): Observable<User> {
    return this.http.post<User>('/api/register', data);
  }

  logout() {
    this.jwtSrv.removeToken();
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }
}
