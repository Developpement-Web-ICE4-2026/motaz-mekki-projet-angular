import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import { db } from './db.js';
import { HttpError } from './errors.js';

const TOKEN_LIFETIME_SECONDS = 8 * 60 * 60;
const PASSWORD_KEY_LENGTH = 64;

export type AuthUser = {
  id: number;
  username: string;
};

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

function signingSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 24) {
    throw new HttpError(
      503,
      'AUTH_NOT_CONFIGURED',
      'Authentication is unavailable. Set a random JWT_SECRET of at least 24 characters and restart the API.',
    );
  }
  return secret;
}

export function assertAuthConfigured(): void {
  signingSecret();
}

export function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return new Promise((resolve, reject) => {
    scrypt(password, salt, PASSWORD_KEY_LENGTH, { N: 16384, r: 8, p: 1 }, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(`${salt.toString('hex')}:${derivedKey.toString('hex')}`);
    });
  });
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [saltHex, keyHex, ...extra] = storedHash.split(':');
  if (!saltHex || !keyHex || extra.length || !/^[a-f0-9]{32}$/i.test(saltHex)
    || !/^[a-f0-9]{128}$/i.test(keyHex)) {
    return false;
  }

  const expected = Buffer.from(keyHex, 'hex');
  return new Promise((resolve, reject) => {
    scrypt(password, Buffer.from(saltHex, 'hex'), PASSWORD_KEY_LENGTH, { N: 16384, r: 8, p: 1 }, (error, actual) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(actual.length === expected.length && timingSafeEqual(actual, expected));
    });
  });
}

function encode(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function createAccessToken(user: AuthUser, now = Date.now()): {
  token: string;
  expiresAt: string;
} {
  const issuedAt = Math.floor(now / 1000);
  const expiresAt = issuedAt + TOKEN_LIFETIME_SECONDS;
  const unsignedToken = [
    encode({ alg: 'HS256', typ: 'JWT' }),
    encode({ sub: user.id, username: user.username, iat: issuedAt, exp: expiresAt }),
  ].join('.');
  const signature = createHmac('sha256', signingSecret()).update(unsignedToken).digest('base64url');

  return {
    token: `${unsignedToken}.${signature}`,
    expiresAt: new Date(expiresAt * 1000).toISOString(),
  };
}

export function verifyAccessToken(token: string, now = Date.now()): AuthUser | null {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [header, payload, signature] = parts;
  const expectedSignature = createHmac('sha256', signingSecret())
    .update(`${header}.${payload}`)
    .digest();
  const actualSignature = Buffer.from(signature, 'base64url');
  if (actualSignature.length !== expectedSignature.length
    || !timingSafeEqual(actualSignature, expectedSignature)) {
    return null;
  }

  let parsedHeader: unknown;
  let parsedPayload: unknown;
  try {
    parsedHeader = JSON.parse(Buffer.from(header, 'base64url').toString('utf8'));
    parsedPayload = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (!isRecord(parsedHeader) || parsedHeader['alg'] !== 'HS256' || !isRecord(parsedPayload)) {
    return null;
  }

  const id = parsedPayload['sub'];
  const username = parsedPayload['username'];
  const expiresAt = parsedPayload['exp'];
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || typeof username !== 'string'
    || typeof expiresAt !== 'number' || expiresAt <= Math.floor(now / 1000)) {
    return null;
  }

  const user = db.prepare('SELECT id, username FROM users WHERE id = ?').get(id) as AuthUser | undefined;
  return user?.username === username ? user : null;
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  try {
    const authorization = req.get('authorization');
    const match = authorization?.match(/^Bearer ([^\s]+)$/i);
    const user = match ? verifyAccessToken(match[1]) : null;
    if (!user) {
      next(new HttpError(401, 'UNAUTHORIZED', 'A valid bearer token is required'));
      return;
    }

    req.authUser = user;
    next();
  } catch (error) {
    next(error);
  }
};

export function requireAuthUser(user: AuthUser | undefined): AuthUser {
  if (!user) {
    throw new HttpError(401, 'UNAUTHORIZED', 'A valid bearer token is required');
  }
  return user;
}

export async function migrateLegacyAccount(): Promise<void> {
  const unownedPets = db.prepare('SELECT COUNT(*) AS count FROM pets WHERE user_id IS NULL')
    .get() as { count: number };
  const username = process.env.AUTH_USERNAME?.trim().toLowerCase();
  const password = process.env.AUTH_PASSWORD;
  if (unownedPets.count === 0 || !username || !password) {
    return;
  }

  const passwordHash = await hashPassword(password);
  const migrate = db.transaction(() => {
    db.prepare('INSERT OR IGNORE INTO users (username, password_hash) VALUES (?, ?)')
      .run(username, passwordHash);
    const user = db.prepare('SELECT id FROM users WHERE username = ?').get(username) as { id: number } | undefined;
    if (!user) {
      throw new Error('Legacy account could not be created');
    }
    db.prepare('UPDATE pets SET user_id = ? WHERE user_id IS NULL').run(user.id);
  });
  migrate();
}
