import { describe, it, expect } from 'vitest';
import {
  validateLoginForm,
  validateRegisterForm,
  getPasswordStrength,
} from './authValidators';

describe('validateLoginForm', () => {
  it('lolos untuk username atau email yang valid', () => {
    expect(validateLoginForm({ identifier: 'Lorekeeper01', password: 'abcdefg1' })).toEqual({});
    expect(validateLoginForm({ identifier: 'keeper@lorekeeper.gg', password: 'abcdefg1' })).toEqual({});
  });

  it('menolak field kosong, email salah, dan passkey pendek', () => {
    expect(validateLoginForm({ identifier: '', password: '' })).toHaveProperty('identifier');
    expect(validateLoginForm({ identifier: 'a@b', password: 'x' })).toMatchObject({
      identifier: 'Format email tidak valid.',
      password: 'Passkey minimal 8 karakter.',
    });
  });
});

describe('validateRegisterForm', () => {
  const valid = {
    username: 'Keeper_01',
    email: 'keeper@lorekeeper.gg',
    password: 'passkey123',
    agreeTerms: true,
  };

  it('lolos untuk data yang valid', () => {
    expect(validateRegisterForm(valid)).toEqual({});
  });

  it('mendeteksi setiap field yang tidak valid', () => {
    const errors = validateRegisterForm({
      username: 'ab!',
      email: 'bukan-email',
      password: 'abcdefgh',
      agreeTerms: false,
    });
    expect(Object.keys(errors).sort()).toEqual(['agreeTerms', 'email', 'password', 'username']);
  });
});

describe('getPasswordStrength', () => {
  it('memberi skor bertingkat', () => {
    expect(getPasswordStrength('').score).toBe(0);
    expect(getPasswordStrength('abc').score).toBe(1);
    expect(getPasswordStrength('Abcdefgh12!xyz').score).toBe(4);
  });
});
