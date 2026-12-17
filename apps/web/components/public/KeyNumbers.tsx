import React from 'react';

export interface KeyNumber {
  label: string;
  value: number | string;
  unit: string;
  year: number | string;
}

export function formatCompactNumber(val: number | string): string {
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val ?? '—');
  const abs = Math.abs(num);
  if (abs >= 1e12) return `${(num / 1e12).toFixed(2).replace(/\.00$/, '')}T`;
  if (abs >= 1e9) return `${(num / 1e9).toFixed(2).replace(/\.00$/, '')}B`;
  return num.toLocaleString('en-US');
}

export function KeyNumbers({ items }: { items?: KeyNumber[] | null }) {
  if (!Array.isArray(items) || items.length === 0) return null;

  const sorted = [...items].sort((a, b) => {
    const ya = Number(b.year ?? 0) - Number(a.year ?? 0);
    if (ya !== 0) return ya;
    return Number(b.value ?? 0) - Number(a.value ?? 0);
  });

  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {sorted.map((item, idx) => (
        <div
          key={idx}
          className="min-w-[150px] shrink-0 rounded-xl border border-slate-800 bg-slate-950/70 p-3"
        >
          <div className="text-lg font-bold text-white">
            {formatCompactNumber(item.value)}{' '}
            <span className="text-xs font-normal text-slate-400">{item.unit}</span>
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {item.label} · {item.year}
          </div>
        </div>
      ))}
    </div>
  );
}
