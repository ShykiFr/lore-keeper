export const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateLoginForm({ identifier = '', password = '' }) {
  const errors = {};
  const id = identifier.trim();

  if (!id) {
    errors.identifier = 'Keeper ID atau email wajib diisi.';
  } else if (id.includes('@')) {
    if (!EMAIL_REGEX.test(id)) errors.identifier = 'Format email tidak valid.';
  } else if (id.length < 3) {
    errors.identifier = 'Keeper ID minimal 3 karakter.';
  } else if (!USERNAME_REGEX.test(id)) {
    errors.identifier = 'Keeper ID hanya boleh huruf, angka, dan underscore.';
  }

  if (!password) {
    errors.password = 'Passkey wajib diisi.';
  } else if (password.length < 8) {
    errors.password = 'Passkey minimal 8 karakter.';
  }

  return errors;
}

export function validateRegisterForm({
  username = '',
  email = '',
  password = '',
  agreeTerms = false,
}) {
  const errors = {};
  const name = username.trim();
  const mail = email.trim();

  if (!name) {
    errors.username = 'Keeper Handle wajib diisi.';
  } else if (name.length < 3 || name.length > 20) {
    errors.username = 'Keeper Handle harus 3–20 karakter.';
  } else if (!USERNAME_REGEX.test(name)) {
    errors.username = 'Hanya boleh huruf, angka, dan underscore.';
  }

  if (!mail) {
    errors.email = 'Email wajib diisi.';
  } else if (!EMAIL_REGEX.test(mail) || mail.length > 100) {
    errors.email = 'Format email tidak valid.';
  }

  if (!password) {
    errors.password = 'Passkey wajib diisi.';
  } else if (password.length < 8) {
    errors.password = 'Passkey minimal 8 karakter.';
  } else if (password.length > 64) {
    errors.password = 'Passkey maksimal 64 karakter.';
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Passkey harus mengandung huruf dan angka.';
  }

  if (!agreeTerms) {
    errors.agreeTerms = 'Kamu harus menyetujui Terms dan Privacy Policy.';
  }

  return errors;
}

/**
 * Skor kekuatan passkey 0–4.
 * 0 = belum diisi, 1 = lemah, 2 = cukup, 3 = kuat, 4 = sangat kuat
 */
export function getPasswordStrength(password = '') {
  if (!password) return { score: 0, label: 'WAITING INPUT' };

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const normalized = Math.max(1, Math.min(4, password.length < 8 ? 1 : score - 1));
  const labels = ['WAITING INPUT', 'WEAK', 'FAIR', 'STRONG', 'FORTIFIED'];
  return { score: normalized, label: labels[normalized] };
}
