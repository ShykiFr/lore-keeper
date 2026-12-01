import React, { useState } from 'react';
import Navbar from './components/Navbar';
import AddGameForm from './components/AddGameForm';
import VaultSummary from './components/VaultSummary';
import VaultList from './components/VaultList';
import ExplorePage from './pages/ExplorePage';

const MOCK_USER = { username: 'Lorekeeper01' };

export default function App() {
  const [activePage, setActivePage] = useState('vault');
  const [user, setUser] = useState(MOCK_USER);

  const [vaultGames, setVaultGames] = useState([]);

  const handleAddGame = (newGame) => {
    setVaultGames((prev) => [newGame, ...prev]);
  };

  const handleToggleTrackFromApi = (apiGame) => {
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
  };

  const handleUpdateStatus = (id, newStatus) => {
    setVaultGames((prev) =>
      prev.map((game) => (game.id === id ? { ...game, status: newStatus } : game))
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
            setActivePage('vault');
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
        <main className="max-w-7xl mx-auto px-6 py-10">
          <div className="mb-6 pb-5 border-b border-zinc-800/80">
            <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest">
              PERSONAL COLLECTION // VAULT
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              My Game Vault
            </h2>
          </div>

          <VaultSummary games={vaultGames} />
          <AddGameForm onAddGame={handleAddGame} />
          <VaultList
            games={vaultGames}
            onUpdateStatus={handleUpdateStatus}
            onRemoveGame={handleRemoveGame}
          />
        </main>
      ) : (
        <ExplorePage
          vaultGames={vaultGames}
          onToggleTrack={handleToggleTrackFromApi}
        />
      )}
    </div>
  );
}