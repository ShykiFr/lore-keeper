import React, { useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import VaultPage from './pages/VaultPage';
import ExplorePage from './pages/ExplorePage';

const MOCK_USER = { username: 'Lorekeeper01' };
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const formatStatusForUi = (status) => {
  const map = {
    BACKLOG: 'Backlog',
    PLAYING: 'Playing',
    COMPLETED: 'Completed',
  };
  return map[status] || 'Backlog';
};

export default function App() {
  const [activePage, setActivePage] = useState('explore');
  const [user, setUser] = useState(MOCK_USER);
  const [vaultGames, setVaultGames] = useState([]);

  const handleAddGame = (newGame) => {
    setVaultGames((prev) => [newGame, ...prev]);
  };

  const handleSaveAiRecommendation = async (rec) => {
    const dealId = `ai-${rec.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;

    try {
      await fetch(`${API_BASE_URL}/games`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dealId,
          title: rec.title,
          salePrice: 0,
          normalPrice: 0,
          releaseYear: rec.releaseYear ?? undefined,
          status: rec.suggestedStatus,
          notes: `[AI Recommendation] ${rec.reason}`,
        }),
      });
    } catch {
    }

    setVaultGames((prev) => [
      {
        id: dealId,
        title: rec.title,
        genre: rec.genre,
        status: formatStatusForUi(rec.suggestedStatus),
        rating: 8,
        source: 'AI Recommendation',
      },
      ...prev,
    ]);
  };

  const handleToggleTrackFromApi = useCallback((apiGame) => {
    setVaultGames((prev) => {
      const exists = prev.some((item) => item.id === apiGame.dealID);
      if (exists) {
        return prev.filter((item) => item.id !== apiGame.dealID);
      }
      return [
        {
          id: apiGame.dealID,
          title: apiGame.title,
          genre: 'PC Game',
          status: 'Backlog',
          rating: Math.round((Number(apiGame.metacriticScore) || 75) / 10),
          thumb: apiGame.thumb,
          source: 'CheapShark API',
        },
        ...prev,
      ];
    });
  }, []);

  const handleUpdateStatus = (id, newStatus) => {
    setVaultGames((prev) =>
      prev.map((game) => (game.id === id ? { ...game, status: newStatus } : game)),
    );
  };

  const handleRemoveGame = (id) => {
    setVaultGames((prev) => prev.filter((game) => game.id !== id));
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 flex flex-col items-center justify-center gap-4">
        <p className="text-zinc-400 font-mono text-sm">Kamu sudah logout (simulasi).</p>
        <button
          onClick={() => {
            setUser(MOCK_USER);
            setActivePage('explore');
          }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition cursor-pointer"
        >
          Login Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 font-sans antialiased selection:bg-indigo-500 selection:text-white">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        vaultCount={vaultGames.length}
        user={user}
        onLogout={() => setUser(null)}
      />

      {activePage === 'vault' ? (
        <VaultPage
          vaultGames={vaultGames}
          onAddGame={handleAddGame}
          onUpdateStatus={handleUpdateStatus}
          onRemoveGame={handleRemoveGame}
        />
      ) : (
        <ExplorePage
          vaultGames={vaultGames}
          onToggleTrack={handleToggleTrackFromApi}
          onSaveAiRecommendation={handleSaveAiRecommendation}
        />
      )}
    </div>
  );
}