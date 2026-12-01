import { Injectable, signal } from '@angular/core';

export const FOREPETS_TOKEN_KEY = 'forepets_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly isAuthenticated = signal(false);
  readonly token = signal<string | null>(null);

  constructor() {
    if (typeof sessionStorage !== 'undefined') {
      this.isAuthenticated.set(sessionStorage.getItem('forepets_authorized') === 'true');
      this.token.set(sessionStorage.getItem(FOREPETS_TOKEN_KEY));
    }
  }

  login(token?: string): void {
    this.isAuthenticated.set(true);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('forepets_authorized', 'true');
      if (token) {
        sessionStorage.setItem(FOREPETS_TOKEN_KEY, token);
        this.token.set(token);
      }
    }
  }

  logout(): void {
    this.isAuthenticated.set(false);
    this.token.set(null);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('forepets_authorized');
      sessionStorage.removeItem(FOREPETS_TOKEN_KEY);
    }
  }
}
