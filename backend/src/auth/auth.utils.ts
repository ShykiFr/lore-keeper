import {
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: string,
  keylen: number,
) => Promise<Buffer>;

const KEY_LENGTH = 64;

export interface TokenPayload {
  sub: number;
  username: string;
  iat: number;
  exp: number;
}

export function getJwtSecret(): string {
  return (
    process.env.JWT_SECRET ||
    process.env.APP_AUTH_TOKEN ||
    'lorekeeper-dev-secret'
  );
}

/* ---------- Password hashing (scrypt + random salt) ---------- */

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = await scrypt(password, salt, KEY_LENGTH);
  return `${salt}:${derived.toString('hex')}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const [salt, hashHex] = storedHash.split(':');
  if (!salt || !hashHex) return false;

  const stored = Buffer.from(hashHex, 'hex');
  const derived = await scrypt(password, salt, stored.length);
  return stored.length === derived.length && timingSafeEqual(stored, derived);
}

/* ---------- JWT (HS256) ---------- */

const base64Url = (input: Buffer | string) =>
  Buffer.from(input).toString('base64url');

const sign = (data: string, secret: string) =>
  createHmac('sha256', secret).update(data).digest('base64url');

export function signToken(
  payload: { sub: number; username: string },
  expiresInSeconds: number,
  secret = getJwtSecret(),
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64Url(
    JSON.stringify({ ...payload, iat: now, exp: now + expiresInSeconds }),
  );
  return `${header}.${body}.${sign(`${header}.${body}`, secret)}`;
}

export function verifyToken(
  token: string,
  secret = getJwtSecret(),
): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const expected = Buffer.from(sign(`${header}.${body}`, secret));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8'),
    ) as TokenPayload;
    if (typeof payload.exp !== 'number' || payload.exp * 1000 < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
