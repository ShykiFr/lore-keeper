import React, { useMemo } from 'react';
import { calculateVaultStats } from '../utils/gameUtils';

export default function VaultSummary({ games }) {
  const { total, playing, completed, avgRating } = useMemo(
    () => calculateVaultStats(games),
    [games],
  );

  const stats = [
    { label: 'Total Game', value: total, color: 'text-white' },
    { label: 'Sedang Dimainkan', value: playing, color: 'text-indigo-400' },
    { label: 'Tamat (Completed)', value: completed, color: 'text-emerald-400' },
    { label: 'Rata-rata Rating', value: `★ ${avgRating}`, color: 'text-amber-400' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-zinc-900/50 border border-zinc-800/90 rounded-xl p-4"
        >
          <span className="text-[11px] font-mono uppercase text-zinc-500 block">
            {stat.label}
          </span>
          <span className={`text-2xl font-bold mt-1 block ${stat.color}`}>
            {stat.value}
          </span>
        </div>
      ))}
    </div>
  );
}