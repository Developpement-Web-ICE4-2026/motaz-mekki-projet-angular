import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export type NormalizedHttpError = {
  code: string;
  message: string;
  status: number;
};

export function normalizeHttpError(error: unknown): NormalizedHttpError {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as {
      error?: { code?: string; message?: string };
      code?: string;
      message?: string;
    } | null;
    const message = body?.error?.message
      ?? body?.message
      ?? (error.status === 0 ? 'The server could not be reached.' : error.statusText);

    return {
      code: body?.error?.code ?? body?.code ?? `HTTP_${error.status}`,
      message,
      status: error.status,
    };
  }

  return {
    code: 'NETWORK_ERROR',
    message: 'The server could not be reached.',
    status: 0,
  };
}

function isApiRequest(request: HttpRequest<unknown>): boolean {
  if (request.url.startsWith('/api/')) {
    return true;
  }

  try {
    return new URL(request.url, 'http://forepets.local').pathname.startsWith('/api/');
  } catch {
    return false;
  }
}

export const forepetsHttpInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const token = auth.token();
  const shouldAddToken = isApiRequest(request)
    && !!token
    && !request.headers.has('Authorization');
  const authenticatedRequest = shouldAddToken
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(authenticatedRequest).pipe(
    catchError((error: unknown) => {
      const normalized = normalizeHttpError(error);
      if (error instanceof HttpErrorResponse) {
        if (error.status === 401 && auth.token()) {
          auth.logout();
        }
        return throwError(() => new HttpErrorResponse({
          error: normalized,
          headers: error.headers,
          status: error.status,
          statusText: error.statusText,
          url: error.url ?? undefined,
        }));
      }
      return throwError(() => new HttpErrorResponse({
        error: normalized,
        status: normalized.status,
        statusText: normalized.message,
      }));
    }),
  );
};
