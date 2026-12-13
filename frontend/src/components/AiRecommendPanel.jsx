import React, { useState } from 'react';

const API_BASE_URL = 'http://localhost:3000';
const AUTH_TOKEN = 'lorekeeper-dev-token';

export default function AiRecommendPanel({ vaultGames, onSaveRecommendation }) {
  const [prompt, setPrompt] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [usedFallback, setUsedFallback] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savingTitle, setSavingTitle] = useState(null);

  const handleRequestAi = async (e) => {
    e.preventDefault();
    if (prompt.trim().length < 5) {
      setError('Tuliskan minimal 5 karakter mengenai mood atau game yang kamu cari.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setUsedFallback(false);

    try {
      const response = await fetch(`${API_BASE_URL}/ai/recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${AUTH_TOKEN}`,
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          excludeTitles: vaultGames.map((g) => g.title),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg = Array.isArray(data?.message)
          ? data.message.join(' ')
          : data?.message || `Permintaan AI gagal (Status: ${response.status}).`;
        throw new Error(msg);
      }

      setRecommendations(data.recommendations || []);
      setUsedFallback(Boolean(data.usedFallback));
    } catch (err) {
      setError(
        err.message ||
          'Gagal menghubungi backend AI. Pastikan server NestJS berjalan di port 3000.',
      );
      setRecommendations([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmSave = async (rec) => {
    setSavingTitle(rec.title);
    await onSaveRecommendation(rec);
    setSavingTitle(null);
  };

  return (
    <section className="mb-12">
      {/* Header Bagian AI */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-4 gap-3">
        <div>
          <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest">
            AI CURATOR // OPENROUTER
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
            AI Game Recommendations
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Hasil AI bersifat draf rekomendasi. Klik tombol <strong className="text-zinc-200">+ Simpan</strong> untuk menyimpannya ke Vault.
          </p>
        </div>
      </div>

      {/* Form Input Teks Bebas */}
      <form
        onSubmit={handleRequestAi}
        className="flex flex-col sm:flex-row gap-3 mb-5 bg-zinc-900/50 border border-zinc-800/90 p-4 rounded-xl"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Contoh: Lagi capek habis ngoding, pengen main game RPG santai di bawah 25 jam..."
          maxLength={300}
          className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition cursor-pointer shrink-0"
        >
          {isLoading ? 'Menganalisis...' : 'Minta Rekomendasi AI'}
        </button>
      </form>

      {/* State Error */}
      {error && (
        <div className="mb-5 border border-rose-900/60 bg-rose-950/25 rounded-xl p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-rose-200">Gagal Mendapatkan Rekomendasi AI</p>
            <p className="text-xs text-rose-300/80 mt-0.5">{error}</p>
          </div>
          <button
            type="button"
            onClick={handleRequestAi}
            className="text-xs bg-zinc-100 hover:bg-white text-zinc-950 font-semibold px-3 py-1.5 rounded-lg cursor-pointer shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Peringatan jika fallback aktif (misal hasil prompt injection ternormalisasi) */}
      {usedFallback && !error && (
        <div className="mb-4 border border-amber-800/60 bg-amber-950/25 rounded-xl px-4 py-3 text-xs text-amber-300">
          Respons mentah model tidak sesuai format yang diharapkan. Sistem menerapkan normalisasi fallback agar data tetap valid.
        </div>
      )}

      {/* Tabel 1: Tabel Rekomendasi AI */}
      {recommendations.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-indigo-500/30 bg-[#0d0d14]/90 shadow-xl shadow-black/60">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-indigo-950/25 text-zinc-400 text-xs uppercase tracking-wider font-mono">
                <th className="py-3.5 pl-5 pr-4 font-medium">Recommended Game</th>
                <th className="py-3.5 px-4 font-medium">Genre</th>
                <th className="py-3.5 px-4 font-medium">Saran Status</th>
                <th className="py-3.5 px-4 text-right font-medium">Est. Durasi</th>
                <th className="py-3.5 px-4 font-medium">Alasan AI</th>
                <th className="py-3.5 pl-4 pr-5 text-right font-medium w-32">Konfirmasi</th>
              </tr>
            </thead>
            <tbody>
              {recommendations.map((rec, idx) => {
                const alreadyInVault = vaultGames.some(
                  (g) => g.title.toLowerCase() === rec.title.toLowerCase(),
                );
                const isSaving = savingTitle === rec.title;

                return (
                  <tr
                    key={`${rec.title}-${idx}`}
                    className="border-b border-zinc-800/70 hover:bg-indigo-500/[0.05] transition"
                  >
                    <td className="py-4 pl-5 pr-4">
                      <span className="font-semibold text-zinc-100 block">{rec.title}</span>
                      <span className="text-xs font-mono text-zinc-500">
                        {rec.releaseYear ? `Rilis ${rec.releaseYear}` : 'PC / Multiplatform'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-xs font-mono bg-zinc-900 border border-zinc-800 text-zinc-300 px-2 py-0.5 rounded">
                        {rec.genre}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-xs font-mono bg-indigo-950/60 border border-indigo-800/50 text-indigo-300 px-2 py-0.5 rounded">
                        {rec.suggestedStatus}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right text-sm font-mono text-zinc-300 tabular-nums">
                      ~{rec.estimatedHours} jam
                    </td>
                    <td className="py-4 px-4 text-xs text-zinc-400 max-w-xs leading-relaxed">
                      {rec.reason}
                    </td>
                    <td className="py-4 pl-4 pr-5 text-right">
                      <button
                        type="button"
                        disabled={alreadyInVault || isSaving}
                        onClick={() => handleConfirmSave(rec)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border cursor-pointer ${
                          alreadyInVault
                            ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-400 cursor-default'
                            : 'bg-indigo-600 hover:bg-indigo-500 border-indigo-500 text-white disabled:opacity-50'
                        }`}
                      >
                        {alreadyInVault
                          ? '✓ Di Vault'
                          : isSaving
                            ? 'Menyimpan...'
                            : '+ Simpan'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}