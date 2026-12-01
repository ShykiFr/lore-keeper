import React, { useState } from 'react';

export default function AddGameForm({ onAddGame }) {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('RPG');
  const [status, setStatus] = useState('Backlog');
  const [rating, setRating] = useState('8');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddGame({
      id: `manual-${Date.now()}`,
      title: title.trim(),
      genre,
      status,
      rating: Number(rating) || 0,
      source: 'Manual Entry',
    });

    setTitle('');
    setGenre('RPG');
    setStatus('Backlog');
    setRating('8');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-zinc-900/50 border border-zinc-800/90 rounded-xl p-5 mb-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-zinc-100">Tambah Game ke Vault</h3>
        <span className="text-[11px] font-mono text-zinc-500">MANUAL ENTRY</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Judul game"
          required
          className="lg:col-span-2 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
        />

        <select
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none cursor-pointer"
        >
          <option value="RPG">RPG</option>
          <option value="Action">Action</option>
          <option value="Roguelike">Roguelike</option>
          <option value="Strategy">Strategy</option>
          <option value="Indie">Indie</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none cursor-pointer"
        >
          <option value="Backlog">Backlog</option>
          <option value="Playing">Playing</option>
          <option value="Completed">Completed</option>
          <option value="Dropped">Dropped</option>
        </select>

        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            max="10"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            title="Rating pribadi (1-10)"
            className="w-16 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-2.5 py-2 text-sm text-amber-400 font-mono text-center focus:outline-none"
          />
          <button
            type="submit"
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
          >
            Tambah
          </button>
        </div>
      </div>
    </form>
  );
}