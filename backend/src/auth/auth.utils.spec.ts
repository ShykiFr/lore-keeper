import { describe, expect, it } from 'vitest';
import {
  hashPassword,
  signToken,
  verifyPassword,
  verifyToken,
} from './auth.utils.js';

describe('auth.utils', () => {
  it('hash & verifikasi password dengan benar', async () => {
    const hash = await hashPassword('rahasia123');
    expect(hash).not.toContain('rahasia123');
    expect(await verifyPassword('rahasia123', hash)).toBe(true);
    expect(await verifyPassword('salah12345', hash)).toBe(false);
  });

  it('token valid bisa diverifikasi dan berisi payload', () => {
    const token = signToken({ sub: 7, username: 'keeper' }, 60, 'secret');
    const payload = verifyToken(token, 'secret');
    expect(payload?.sub).toBe(7);
    expect(payload?.username).toBe('keeper');
  });

  it('menolak token dengan secret berbeda, rusak, atau kedaluwarsa', () => {
    const token = signToken({ sub: 1, username: 'a' }, 60, 'secret');
    expect(verifyToken(token, 'other')).toBeNull();
    expect(verifyToken('abc.def', 'secret')).toBeNull();
    expect(verifyToken(signToken({ sub: 1, username: 'a' }, -10, 'secret'), 'secret')).toBeNull();
  });
});
