import React, { useState, useCallback, useEffect } from 'react';
import Navbar from './components/Navbar';
import VaultPage from './pages/VaultPage';
import ExplorePage from './pages/ExplorePage';
import AuthPage from './pages/AuthPage';
import { clearAuthToken, getAuthToken, getCurrentUser, saveAuthToken } from './services/api';

const API_BASE_URL = 'http://localhost:3000';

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
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getAuthToken()));
  const [vaultGames, setVaultGames] = useState([]);

  useEffect(() => {
    if (!getAuthToken()) return;
    getCurrentUser()
      .then((profile) => setUser(profile))
      .catch(() => setUser(null))
      .finally(() => setAuthChecking(false));
  }, []);

  const handleAuthenticated = ({ accessToken, user: profile }, remember) => {
    saveAuthToken(accessToken, remember);
    setUser(profile);
    setActivePage('explore');
  };

  const handleLogout = () => {
    clearAuthToken();
    setUser(null);
  };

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

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] text-zinc-400 flex items-center justify-center font-mono text-xs tracking-widest">
        VERIFYING KEEPER SESSION...
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 font-sans antialiased selection:bg-indigo-500 selection:text-white">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        vaultCount={vaultGames.length}
        user={user}
        onLogout={handleLogout}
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