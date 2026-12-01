import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from './auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([
          { path: 'login', component: TestLoginComponent },
          { path: 'protected', canActivate: [authGuard], component: TestProtectedComponent },
        ]),
      ],
    }).compileComponents();
  });

  it('rejects unauthenticated navigation', async () => {
    TestBed.inject(AuthService).logout();
    const harness = await RouterTestingHarness.create('/login');
    await harness.navigateByUrl('/protected');

    expect(TestBed.inject(Router).url).toContain('/login');
    expect(TestBed.inject(Router).url).toContain('returnUrl=%2Fprotected');
  });

  it('allows authenticated navigation', async () => {
    TestBed.inject(AuthService).setSession('test-token', new Date(Date.now() + 60_000).toISOString());
    const harness = await RouterTestingHarness.create('/login');
    await harness.navigateByUrl('/protected');

    expect(TestBed.inject(Router).url).toBe('/protected');
  });
});

import { Component } from '@angular/core';

@Component({ template: 'Login' })
class TestLoginComponent {}

@Component({ template: 'Protected' })
class TestProtectedComponent {}
