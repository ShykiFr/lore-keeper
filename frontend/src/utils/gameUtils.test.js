import { describe, it, expect } from 'vitest';
import {
  filterAndSortGames,
  calculateVaultStats,
  formatReleaseYear,
} from './gameUtils';

describe('filterAndSortGames', () => {
  const sampleGames = [
    { title: 'Hollow Knight', metacriticScore: '87', steamRatingPercent: '97', salePrice: '7.49' },
    { title: 'Hades', metacriticScore: '93', steamRatingPercent: '98', salePrice: '9.99' },
    { title: 'Celeste', metacriticScore: '94', steamRatingPercent: '97', salePrice: '4.99' },
  ];

  it('memfilter judul secara case-insensitive dan mengurutkan berdasarkan harga termurah (happy path)', () => {
    // Arrange
    const query = 'h';
    const sortBy = 'price-asc';

    // Act
    const result = filterAndSortGames(sampleGames, query, sortBy);

    // Assert
    expect(result.map((g) => g.title)).toEqual(['Hollow Knight', 'Hades']);
  });

  it('mengembalikan array kosong jika input bukan array atau pencarian tidak cocok (edge case)', () => {
    // Arrange
    const invalidInput = null;

    // Act
    const invalidResult = filterAndSortGames(invalidInput, 'hades', 'default');
    const notFoundResult = filterAndSortGames(sampleGames, 'tidak-ada', 'default');

    // Assert
    expect(invalidResult).toEqual([]);
    expect(notFoundResult).toEqual([]);
  });

  it('tidak memutasi array asli saat melakukan sorting', () => {
    // Arrange
    const originalCopy = [...sampleGames];

    // Act
    const sorted = filterAndSortGames(sampleGames, '', 'metacritic');

    // Assert
    expect(sorted.map((g) => g.title)).toEqual(['Celeste', 'Hades', 'Hollow Knight']);
    expect(sampleGames).toEqual(originalCopy);
  });
});

describe('calculateVaultStats', () => {
  it('menghitung total, status Playing/Completed, dan rata-rata rating dengan benar (happy path)', () => {
    // Arrange
    const vault = [
      { status: 'Playing', rating: 9 },
      { status: 'Completed', rating: 8 },
      { status: 'Backlog', rating: 7 },
    ];

    // Act
    const stats = calculateVaultStats(vault);

    // Assert
    expect(stats).toEqual({
      total: 3,
      playing: 1,
      completed: 1,
      avgRating: '8.0',
    });
  });

  it('mengembalikan nilai nol dan avgRating "0.0" jika array kosong (edge case)', () => {
    // Arrange
    const emptyVault = [];

    // Act
    const stats = calculateVaultStats(emptyVault);

    // Assert
    expect(stats).toEqual({
      total: 0,
      playing: 0,
      completed: 0,
      avgRating: '0.0',
    });
  });

  it('tidak menghasilkan NaN jika terdapat rating tidak valid (invalid input)', () => {
    // Arrange
    const dirtyVault = [
      { status: 'Completed', rating: 8 },
      { status: 'Playing', rating: 'bukan-angka' },
      { status: 'Backlog', rating: null },
    ];

    // Act
    const stats = calculateVaultStats(dirtyVault);

    // Assert
    expect(stats.avgRating).toBe('2.7');
    expect(stats.total).toBe(3);
  });
});

describe('formatReleaseYear', () => {
  it('mengonversi unix timestamp valid menjadi tahun rilis (happy path)', () => {
    // Arrange
    const timestamp = 1704067200; // 1 Jan 2024 UTC

    // Act
    const year = formatReleaseYear(timestamp);

    // Assert
    expect(year).toBe(2024);
  });

  it('mengembalikan "—" jika timestamp bernilai 0, null, atau undefined (edge case)', () => {
    // Arrange & Act
    const zeroResult = formatReleaseYear(0);
    const nullResult = formatReleaseYear(null);
    const undefinedResult = formatReleaseYear(undefined);

    // Assert
    expect(zeroResult).toBe('—');
    expect(nullResult).toBe('—');
    expect(undefinedResult).toBe('—');
  });

  it('mengembalikan "—" jika timestamp negatif atau bukan angka valid (invalid input)', () => {
    // Arrange & Act
    const negativeResult = formatReleaseYear(-5000);
    const nanResult = formatReleaseYear('abc');

    // Assert
    expect(negativeResult).toBe('—');
    expect(nanResult).toBe('—');
  });
});