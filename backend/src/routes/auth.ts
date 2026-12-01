import { Router } from 'express';
import {
  assertAuthConfigured,
  createAccessToken,
  hashPassword,
  requireAuth,
  requireAuthUser,
  verifyPassword,
} from '../auth.js';
import { db } from '../db.js';
import { asyncHandler, HttpError } from '../errors.js';
import { logger } from '../logger.js';

export const authRouter = Router();

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function credentialsFrom(body: unknown, registering = false): { username: string; password: string } {
  if (!isRecord(body) || typeof body['username'] !== 'string' || typeof body['password'] !== 'string') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'username and password are required');
  }

  const username = body['username'].trim().toLowerCase();
  const password = body['password'];
  if (registering && !/^[a-z0-9._-]{3,32}$/.test(username)) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'username must be 3-32 characters and contain only letters, numbers, dots, underscores or hyphens',
    );
  }
  if (!registering && (!username || username.length > 128)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'username must be between 1 and 128 characters');
  }
  if (registering && (password.length < 8 || password.length > 128)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'password must be between 8 and 128 characters');
  }
  if (!registering && (!password || password.length > 1024)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'password must be between 1 and 1024 characters');
  }
  return { username, password };
}

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Create a user account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username: { type: string, minLength: 3, maxLength: 32 }
 *               password: { type: string, format: password, minLength: 8, maxLength: 128 }
 *     responses:
 *       201: { description: Account created and signed in }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       409: { description: Username is already taken }
 *       503: { description: Authentication is not configured }
 */
authRouter.post('/register', asyncHandler(async (req, res) => {
  assertAuthConfigured();
  const { username, password } = credentialsFrom(req.body, true);
  const passwordHash = await hashPassword(password);
  const result = db.prepare(
    'INSERT INTO users (username, password_hash) VALUES (?, ?) ON CONFLICT(username) DO NOTHING',
  ).run(username, passwordHash);
  if (!result.changes) {
    throw new HttpError(409, 'USERNAME_TAKEN', 'That username is already in use');
  }

  const user = { id: Number(result.lastInsertRowid), username };
  logger.info('auth.register', { result: 'success' });
  res.status(201).json({ ...createAccessToken(user), user });
}));

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Log in and receive a bearer token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username: { type: string }
 *               password: { type: string, format: password }
 *     responses:
 *       200:
 *         description: Signed access token and expiry
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [token, expiresAt, user]
 *               properties:
 *                 token: { type: string }
 *                 expiresAt: { type: string, format: date-time }
 *                 user: { type: object }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { description: Invalid username or password }
 *       503: { description: Authentication is not configured }
 */
authRouter.post('/login', asyncHandler(async (req, res) => {
  assertAuthConfigured();
  const { username, password } = credentialsFrom(req.body);
  const user = db.prepare('SELECT id, username, password_hash FROM users WHERE username = ?')
    .get(username) as { id: number; username: string; password_hash: string } | undefined;
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    logger.warn('auth.login', { result: 'failure' });
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Username or password is incorrect');
  }

  const account = { id: user.id, username: user.username };
  logger.info('auth.login', { result: 'success' });
  res.json({ ...createAccessToken(account), user: account });
}));

/**
 * @openapi
 * /auth/me:
 *   get:
 *     summary: Get the signed-in account
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: Signed-in account }
 *       401: { description: A valid bearer token is required }
 */
authRouter.get('/me', requireAuth, (req, res) => {
  res.json(requireAuthUser(req.authUser));
});
