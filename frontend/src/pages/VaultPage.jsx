import React from 'react';
import VaultSummary from '../components/VaultSummary';
import AddGameForm from '../components/AddGameForm';
import VaultList from '../components/VaultList';

export default function VaultPage({
  vaultGames,
  onAddGame,
  onUpdateStatus,
  onRemoveGame,
}) {
  return (
    <main className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-6 pb-5 border-b border-zinc-800/80">
        <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest">
          VAULT
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
          My Game Vault
        </h2>
      </div>

      <VaultSummary games={vaultGames} />
      <AddGameForm onAddGame={onAddGame} />
      <VaultList
        games={vaultGames}
        onUpdateStatus={onUpdateStatus}
        onRemoveGame={onRemoveGame}
      />
    </main>
  );
}