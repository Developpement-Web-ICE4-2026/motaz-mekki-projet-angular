import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';

type LogLevel = 'info' | 'warn' | 'error';

function writeLog(level: LogLevel, event: string, details: Record<string, unknown> = {}): void {
  const record = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...details,
  };
  console[level](JSON.stringify(record));
}

export const logger = {
  info: (event: string, details?: Record<string, unknown>) => writeLog('info', event, details),
  warn: (event: string, details?: Record<string, unknown>) => writeLog('warn', event, details),
  error: (event: string, details?: Record<string, unknown>) => writeLog('error', event, details),
};

export const requestLogger: RequestHandler = (req, res, next) => {
  const requestId = randomUUID();
  const startedAt = process.hrtime.bigint();
  const requestPath = req.path;
  res.locals.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    logger.info('http.request', {
      requestId,
      method: req.method,
      path: requestPath,
      statusCode: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
    });
  });

  next();
};
