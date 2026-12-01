import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('authenticates with the API and saves the returned session', () => {
    let completed = false;
    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    auth.login('caregiver', 'correct-password').subscribe(() => completed = true);

    const request = http.expectOne('/api/auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ username: 'caregiver', password: 'correct-password' });
    expect(auth.isAuthenticated()).toBe(false);
    request.flush({ token: 'signed-token', expiresAt });

    expect(completed).toBe(true);
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.token()).toBe('signed-token');
    expect(sessionStorage.getItem('forepets_token')).toBe('signed-token');
    expect(sessionStorage.getItem('forepets_token_expiry')).toBe(expiresAt);
  });

  it('does not authenticate when the API rejects the credentials', () => {
    let receivedError = false;
    auth.login('caregiver', 'wrong-password').subscribe({
      error: () => receivedError = true,
    });

    http.expectOne('/api/auth/login').flush(
      { error: { code: 'INVALID_CREDENTIALS', message: 'Username or password is incorrect' } },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(receivedError).toBe(true);
    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.token()).toBeNull();
  });
});
