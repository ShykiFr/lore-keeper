export type AllowedStatus = 'BACKLOG' | 'PLAYING' | 'COMPLETED';

export interface NormalizedRecommendation {
  title: string;
  genre: string;
  suggestedStatus: AllowedStatus;
  estimatedHours: number;
  releaseYear: number | null;
  reason: string;
}

const VALID_STATUSES: AllowedStatus[] = ['BACKLOG', 'PLAYING', 'COMPLETED'];
const VALID_GENRES = ['RPG', 'Action', 'Roguelike', 'Strategy', 'Indie', 'Adventure', 'Simulation'];

const FALLBACK_RECOMMENDATIONS: NormalizedRecommendation[] = [
  {
    title: 'Hades',
    genre: 'Roguelike',
    suggestedStatus: 'BACKLOG',
    estimatedHours: 22,
    releaseYear: 2020,
    reason: 'Fallback aman: rekomendasi default karena respons model tidak sesuai format terstruktur.',
  },
];

function sanitizeString(value: unknown, fallback: string, maxLen: number): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[\r\n\t]+/g, ' ').trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLen);
}

function normalizeStatus(value: unknown): AllowedStatus {
  if (typeof value === 'string') {
    const upper = value.trim().toUpperCase() as AllowedStatus;
    if (VALID_STATUSES.includes(upper)) return upper;
  }
  return 'BACKLOG';
}

function normalizeGenre(value: unknown): string {
  if (typeof value === 'string') {
    const match = VALID_GENRES.find(
      (g) => g.toLowerCase() === value.trim().toLowerCase(),
    );
    if (match) return match;
    const cleaned = value.trim().slice(0, 24);
    if (cleaned) return cleaned;
  }
  return 'RPG';
}

function normalizeHours(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0 || num > 500) return 15;
  return Math.round(num);
}

function normalizeYear(value: unknown): number | null {
  const num = Number(value);
  const currentYear = new Date().getFullYear() + 1;
  if (!Number.isInteger(num) || num < 1980 || num > currentYear) return null;
  return num;
}

export function normalizeRecommendations(rawContent: string): {
  items: NormalizedRecommendation[];
  usedFallback: boolean;
} {
  try {
    const stripped = rawContent
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();

    const firstBracket = stripped.indexOf('{');
    const lastBracket = stripped.lastIndexOf('}');
    if (firstBracket === -1 || lastBracket === -1) {
      return { items: FALLBACK_RECOMMENDATIONS, usedFallback: true };
    }

    const parsed = JSON.parse(stripped.slice(firstBracket, lastBracket + 1));
    const rawList = Array.isArray(parsed?.recommendations) ? parsed.recommendations : [];

    if (rawList.length === 0) {
      return { items: FALLBACK_RECOMMENDATIONS, usedFallback: true };
    }

    const normalized: NormalizedRecommendation[] = rawList
      .slice(0, 5)
      .filter((item: unknown) => item && typeof item === 'object')
      .map((item: Record<string, unknown>) => ({
        title: sanitizeString(item.title, 'Unknown Title', 80),
        genre: normalizeGenre(item.genre),
        suggestedStatus: normalizeStatus(item.suggestedStatus),
        estimatedHours: normalizeHours(item.estimatedHours),
        releaseYear: normalizeYear(item.releaseYear),
        reason: sanitizeString(
          item.reason,
          'Sesuai dengan preferensi bermain yang kamu berikan.',
          220,
        ),
      }))
      .filter((item: NormalizedRecommendation) => item.title !== 'Unknown Title');

    if (normalized.length === 0) {
      return { items: FALLBACK_RECOMMENDATIONS, usedFallback: true };
    }

    return { items: normalized, usedFallback: false };
  } catch {
    return { items: FALLBACK_RECOMMENDATIONS, usedFallback: true };
  }
}