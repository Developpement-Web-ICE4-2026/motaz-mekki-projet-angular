import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, TimeoutError, timeout } from 'rxjs';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  readonly credentials = this.formBuilder.nonNullable.group({
    username: ['', [Validators.required, Validators.maxLength(128)]],
    password: ['', [Validators.required, Validators.maxLength(1024)]],
  });
  readonly errorMessage = signal<string | null>(null);
  readonly isSubmitting = signal(false);
  readonly mode = signal<'login' | 'register'>('login');

  toggleMode(): void {
    const mode = this.mode() === 'login' ? 'register' : 'login';
    this.mode.set(mode);
    this.setModeValidators(mode);
    this.errorMessage.set(null);
  }

  private setModeValidators(mode: 'login' | 'register'): void {
    const usernameValidators = mode === 'register'
      ? [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(32),
        Validators.pattern(/^[a-zA-Z0-9._-]+$/),
      ]
      : [Validators.required, Validators.maxLength(128)];
    const passwordValidators = mode === 'register'
      ? [Validators.required, Validators.minLength(8), Validators.maxLength(128)]
      : [Validators.required, Validators.maxLength(1024)];

    this.credentials.controls.username.setValidators(usernameValidators);
    this.credentials.controls.password.setValidators(passwordValidators);
    this.credentials.controls.username.updateValueAndValidity();
    this.credentials.controls.password.updateValueAndValidity();
  }

  login(): void {
    if (this.credentials.invalid || this.isSubmitting()) {
      this.credentials.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    const { username, password } = this.credentials.getRawValue();
    const request = this.mode() === 'register'
      ? this.auth.register(username, password)
      : this.auth.login(username, password);
    request.pipe(
      timeout({ first: 15_000 }),
      finalize(() => this.isSubmitting.set(false)),
    ).subscribe({
      next: () => {
        const requestedUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const returnUrl = requestedUrl?.startsWith('/')
          && !requestedUrl.startsWith('//')
          && requestedUrl !== '/login'
          ? requestedUrl
          : '/pets';
        void this.router.navigateByUrl(returnUrl);
      },
      error: (error: unknown) => {
        const message = error instanceof TimeoutError
          ? 'The request timed out. Check that the API is running and try again.'
          : error instanceof HttpErrorResponse
            ? error.error?.message ?? 'Unable to complete your request. Please try again.'
            : 'Unable to complete your request. Please try again.';
        this.errorMessage.set(message);
      },
    });
  }
}
