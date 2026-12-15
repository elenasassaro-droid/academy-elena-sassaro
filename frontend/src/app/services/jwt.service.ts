import { Injectable } from '@angular/core';

const TOKEN_KEY = 'authToken';

@Injectable({ providedIn: 'root' })
export class JwtService {
  getToken(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  setToken(token: string) {
    sessionStorage.setItem(TOKEN_KEY, token);
  }

  removeToken() {
    sessionStorage.removeItem(TOKEN_KEY);
  }

  hasToken(): boolean {
    return !!this.getToken();
  }
}
