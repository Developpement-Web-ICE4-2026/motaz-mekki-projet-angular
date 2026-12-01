import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly isAuthenticated = signal(false);

  constructor() {
    if (typeof sessionStorage !== 'undefined') {
      this.isAuthenticated.set(sessionStorage.getItem('forepets_authorized') === 'true');
    }
  }

  login(): void {
    this.isAuthenticated.set(true);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('forepets_authorized', 'true');
    }
  }

  logout(): void {
    this.isAuthenticated.set(false);
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('forepets_authorized');
    }
  }
}
