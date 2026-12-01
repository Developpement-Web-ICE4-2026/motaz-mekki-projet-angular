import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../../auth.service';
import { forepetsHttpInterceptor } from '../../http.interceptor';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([forepetsHttpInterceptor])),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'login', component: LoginPage },
          { path: 'pets', component: TestPetsComponent },
        ]),
      ],
    }).compileComponents();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('clears the submitting state and shows a configuration error after login fails', async () => {
    const harness = await RouterTestingHarness.create('/login');
    const page = harness.routeDebugElement?.componentInstance as LoginPage;
    page.credentials.setValue({ username: 'owner', password: 'valid-length-value' });

    page.login();
    expect(page.isSubmitting()).toBe(true);

    TestBed.inject(HttpTestingController).expectOne('/api/auth/login').flush(
      { error: { code: 'AUTH_NOT_CONFIGURED', message: 'Authentication is not configured. Update the server settings.' } },
      { status: 503, statusText: 'Service Unavailable' },
    );
    await harness.fixture.whenStable();

    expect(page.isSubmitting()).toBe(false);
    expect(page.errorMessage()).toContain('Authentication is not configured');
    expect(harness.routeNativeElement?.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(false);
  });

  it('creates an account and signs in after successful registration', async () => {
    const harness = await RouterTestingHarness.create('/login');
    const page = harness.routeDebugElement?.componentInstance as LoginPage;
    page.toggleMode();
    page.credentials.setValue({ username: 'new-caregiver', password: 'secure-password' });

    page.login();
    const request = TestBed.inject(HttpTestingController).expectOne('/api/auth/register');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ username: 'new-caregiver', password: 'secure-password' });
    request.flush({
      token: 'new-account-token',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      user: { id: 1, username: 'new-caregiver' },
    });
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/pets');
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(true);
    expect(sessionStorage.getItem('forepets_token')).toBe('new-account-token');
  });
});

@Component({ template: 'Pets' })
class TestPetsComponent {}
