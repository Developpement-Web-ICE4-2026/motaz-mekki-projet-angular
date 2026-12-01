import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';

export const FOREPETS_TOKEN_KEY = 'forepets_token';
const FOREPETS_EXPIRY_KEY = 'forepets_token_expiry';

type LoginResponse = {
  token: string;
  expiresAt: string;
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly isAuthenticated = signal(false);
  readonly token = signal<string | null>(null);
  private readonly http = inject(HttpClient);

  constructor() {
    if (typeof sessionStorage !== 'undefined') {
      const token = sessionStorage.getItem(FOREPETS_TOKEN_KEY);
      const expiresAt = sessionStorage.getItem(FOREPETS_EXPIRY_KEY);
      if (token && expiresAt && Date.parse(expiresAt) > Date.now()) {
        this.token.set(token);
        this.isAuthenticated.set(true);
      } else {
        this.clearSessionStorage();
      }
    }
  }

  login(username: string, password: string): Observable<void> {
    return this.authenticate('/api/auth/login', username, password);
  }

  register(username: string, password: string): Observable<void> {
    return this.authenticate('/api/auth/register', username, password);
  }

  private authenticate(endpoint: string, username: string, password: string): Observable<void> {
    return this.http.post<LoginResponse>(endpoint, { username, password }).pipe(
      tap(({ token, expiresAt }) => this.setSession(token, expiresAt)),
      map(() => undefined),
    );
  }

  setSession(token: string, expiresAt: string): void {
    this.isAuthenticated.set(true);
    this.token.set(token);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(FOREPETS_TOKEN_KEY, token);
      sessionStorage.setItem(FOREPETS_EXPIRY_KEY, expiresAt);
    }
  }

  logout(): void {
    this.isAuthenticated.set(false);
    this.token.set(null);
    this.clearSessionStorage();
  }

  private clearSessionStorage(): void {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('forepets_authorized');
      sessionStorage.removeItem(FOREPETS_TOKEN_KEY);
      sessionStorage.removeItem(FOREPETS_EXPIRY_KEY);
    }
  }
}
