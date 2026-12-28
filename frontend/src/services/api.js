const API_BASE_URL = 'http://localhost:3000';
const TOKEN_KEY = 'lorekeeper_token';

/* ---------- Token storage ---------- */

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

export function saveAuthToken(token, remember) {
  clearAuthToken();
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

const extractErrorMessage = (data, fallback) =>
  Array.isArray(data?.message) ? data.message.join(' ') : data?.message || fallback;

async function authRequest(path, payload) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(extractErrorMessage(data, `Permintaan gagal (Status: ${response.status}).`));
  }
  return data;
}

/* ---------- Auth API ---------- */

export function loginUser({ identifier, password, rememberMe }) {
  return authRequest('/auth/login', {
    identifier: identifier.trim(),
    password,
    rememberMe,
  });
}

export function registerUser({ username, email, password, agreeTerms }) {
  return authRequest('/auth/register', {
    username: username.trim(),
    email: email.trim(),
    password,
    agreeTerms,
  });
}

export async function getCurrentUser() {
  const token = getAuthToken();
  if (!token) return null;

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 401) {
    clearAuthToken();
    return null;
  }
  if (!response.ok) {
    throw new Error(`Gagal memuat profil (Status: ${response.status}).`);
  }
  return response.json();
}

export const toUiStatus = (status) => {
  const map = {
    BACKLOG: 'Backlog',
    PLAYING: 'Playing',
    COMPLETED: 'Completed',
  };
  return map[status?.toUpperCase()] || 'Backlog';
};

export const toDbStatus = (status) => {
  const upper = status?.toUpperCase();
  if (['BACKLOG', 'PLAYING', 'COMPLETED'].includes(upper)) return upper;
  return 'BACKLOG';
};

export const mapDbGameToUi = (dbGame) => ({
  id: dbGame.dealId,
  dbId: dbGame.id,
  title: dbGame.title,
  genre: 'PC Game',
  status: toUiStatus(dbGame.status),
  rating: dbGame.metacriticScore ? Math.round(dbGame.metacriticScore / 10) : 8,
  thumb: dbGame.thumb || null,
  notes: dbGame.notes || '',
});

export async function getVaultGames() {
  const response = await fetch(`${API_BASE_URL}/games`);
  if (!response.ok) {
    throw new Error(`Gagal memuat data Vault (Status: ${response.status}).`);
  }
  const data = await response.json();
  return data.map(mapDbGameToUi);
}

export async function createVaultGame(payload) {
  const response = await fetch(`${API_BASE_URL}/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.message || `Gagal menyimpan game (Status: ${response.status}).`);
  }

  const saved = await response.json();
  return mapDbGameToUi(saved);
}

export async function updateVaultGameStatus(dbId, status) {
  const response = await fetch(`${API_BASE_URL}/games/${dbId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: toDbStatus(status) }),
  });

  if (!response.ok) {
    throw new Error(`Gagal mengubah status game (Status: ${response.status}).`);
  }

  return response.json();
}

export async function deleteVaultGame(dbId) {
  const response = await fetch(`${API_BASE_URL}/games/${dbId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error(`Gagal menghapus game (Status: ${response.status}).`);
  }
}

export async function requestAiRecommendations(prompt, excludeTitles = []) {
  const response = await fetch(`${API_BASE_URL}/ai/recommend`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify({
      prompt: prompt.trim(),
      excludeTitles,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join(' ')
      : data?.message || `Permintaan AI gagal (Status: ${response.status}).`;
    throw new Error(msg);
  }

  return data;
}