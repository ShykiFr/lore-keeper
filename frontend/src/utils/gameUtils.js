export function filterAndSortGames(games, searchQuery = '', sortBy = 'default') {
  if (!Array.isArray(games)) return [];

  const query = typeof searchQuery === 'string' ? searchQuery.trim().toLowerCase() : '';

  const filtered = games.filter((game) =>
    (game?.title || '').toLowerCase().includes(query),
  );

  return filtered.sort((a, b) => {
    if (sortBy === 'metacritic') {
      return (Number(b.metacriticScore) || 0) - (Number(a.metacriticScore) || 0);
    }
    if (sortBy === 'steam') {
      return (Number(b.steamRatingPercent) || 0) - (Number(a.steamRatingPercent) || 0);
    }
    if (sortBy === 'price-asc') {
      return (Number(a.salePrice) || 0) - (Number(b.salePrice) || 0);
    }
    if (sortBy === 'title') {
      return (a.title || '').localeCompare(b.title || '');
    }
    return 0;
  });
}

export function calculateVaultStats(games) {
  if (!Array.isArray(games) || games.length === 0) {
    return { total: 0, playing: 0, completed: 0, avgRating: '0.0' };
  }

  const total = games.length;
  const playing = games.filter((g) => g?.status === 'Playing').length;
  const completed = games.filter((g) => g?.status === 'Completed').length;
  const totalRating = games.reduce((sum, g) => sum + (Number(g?.rating) || 0), 0);
  const avgRating = (totalRating / total).toFixed(1);

  return { total, playing, completed, avgRating };
}

export function formatReleaseYear(unixTimestamp) {
  const ts = Number(unixTimestamp);
  if (!unixTimestamp || !Number.isFinite(ts) || ts <= 0) {
    return '—';
  }
  return new Date(ts * 1000).getUTCFullYear();
}