import React from 'react';

export default function VaultList({ games, onUpdateStatus, onRemoveGame }) {
  if (games.length === 0) {
    return (
      <div className="border border-dashed border-zinc-800 rounded-xl py-16 px-6 text-center bg-zinc-900/20">
        <p className="text-zinc-200 font-semibold text-base">Belum ada data game</p>
        <p className="text-zinc-500 text-xs mt-1.5">
          Gunakan form di atas atau tekan tombol (+) di halaman Directory untuk menambahkan game.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {games.map((game) => (
        <div
          key={game.id}
          className="bg-zinc-900/60 border border-zinc-800/90 hover:border-indigo-500/40 rounded-xl p-4 flex items-center justify-between gap-4 transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            {game.thumb ? (
              <img
                src={game.thumb}
                alt={game.title}
                className="w-14 h-10 rounded-lg object-cover border border-zinc-700 shrink-0"
              />
            ) : (
              <div className="w-14 h-10 rounded-lg bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center font-mono text-xs font-bold text-indigo-400 shrink-0">
                {game.genre.slice(0, 3).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <h4 className="font-semibold text-zinc-100 truncate">{game.title}</h4>
              <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono mt-0.5">
                <span>{game.genre}</span>
                <span>•</span>
                <span className="text-amber-400">★ {game.rating}/10</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={game.status}
              onChange={(e) => onUpdateStatus(game.id, e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="Backlog">Backlog</option>
              <option value="Playing">Playing</option>
              <option value="Completed">Completed</option>
              <option value="Dropped">Dropped</option>
            </select>

            <button
              onClick={() => onRemoveGame(game.id)}
              title="Hapus game"
              className="w-8 h-8 rounded-lg bg-zinc-950 hover:bg-rose-950/60 border border-zinc-800 hover:border-rose-800 text-zinc-500 hover:text-rose-400 flex items-center justify-center text-xs transition cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}