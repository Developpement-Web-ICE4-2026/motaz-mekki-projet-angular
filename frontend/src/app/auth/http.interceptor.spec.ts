import {
  provideHttpClient,
  withInterceptors,
  HttpClient,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { forepetsHttpInterceptor, normalizeHttpError } from './http.interceptor';

describe('forepetsHttpInterceptor', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([forepetsHttpInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  it('attaches the stored bearer token to API requests', () => {
    TestBed.inject(AuthService).setSession('test-token', new Date(Date.now() + 60_000).toISOString());
    const http = TestBed.inject(HttpTestingController);
    TestBed.inject(HttpClient).get('/api/pets').subscribe();

    const request = http.expectOne('/api/pets');
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-token');
    request.flush([]);
  });

  it('normalizes backend HTTP errors', () => {
    const http = TestBed.inject(HttpTestingController);
    let receivedError: unknown;

    TestBed.inject(HttpClient).get('/api/pets').subscribe({
      error: (error) => receivedError = error,
    });
    http.expectOne('/api/pets').flush(
      { error: { code: 'NOT_FOUND', message: 'Pet not found' } },
      { status: 404, statusText: 'Not Found' },
    );

    const normalized = normalizeHttpError(receivedError);
    expect(normalized).toEqual({
      code: 'NOT_FOUND',
      message: 'Pet not found',
      status: 404,
    });
  });

  it('clears an expired session when an API request is unauthorized', () => {
    const auth = TestBed.inject(AuthService);
    auth.setSession('expired-token', new Date(Date.now() + 60_000).toISOString());
    TestBed.inject(HttpClient).get('/api/pets').subscribe({ error: () => undefined });

    TestBed.inject(HttpTestingController).expectOne('/api/pets').flush(
      { error: { code: 'UNAUTHORIZED', message: 'A valid bearer token is required' } },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.token()).toBeNull();
  });
});
