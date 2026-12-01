import type { ErrorRequestHandler, RequestHandler } from 'express';
import { logger } from './logger.js';

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export const notFound = (message: string): never => {
  throw new HttpError(404, 'NOT_FOUND', message);
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    if (error.status >= 500) {
      logger.error('http.error', {
        requestId: res.locals.requestId,
        statusCode: error.status,
        code: error.code,
        message: error.message,
      });
    }
    res.status(error.status).json({
      error: { code: error.code, message: error.message },
    });
    return;
  }

  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Request body must be valid JSON' },
    });
    return;
  }

  if (error instanceof Error && error.message.includes('SQLITE_CONSTRAINT')) {
    res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Request violates a data constraint' },
    });
    return;
  }

  logger.error('http.error', {
    requestId: res.locals.requestId,
    statusCode: 500,
    message: error instanceof Error ? error.message : 'Unknown error',
    stack: error instanceof Error ? error.stack : undefined,
  });
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
  });
};

export const asyncHandler = (handler: RequestHandler): RequestHandler => {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
};
