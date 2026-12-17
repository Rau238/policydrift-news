import React from 'react';

export interface FreshnessBadgeProps {
  asOf?: string | null;
}

export function FreshnessBadge({ asOf }: FreshnessBadgeProps) {
  if (!asOf) return null;
  const d = new Date(asOf);
  if (Number.isNaN(d.getTime())) return null;

  const ageDays = Math.max(0, Math.floor((Date.now() - d.getTime()) / 86400000));

  let label = 'Current';
  let style = 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300';
  if (ageDays > 730) {
    label = 'Stale — needs refresh';
    style = 'border-rose-500/40 bg-rose-500/15 text-rose-300';
  } else if (ageDays >= 365) {
    label = 'Data older than 1 year';
    style = 'border-amber-500/40 bg-amber-500/15 text-amber-300';
  }

  return (
    <span
      aria-label={`Data age: ${ageDays} days (${label})`}
      title={`As of ${String(asOf).slice(0, 10)} (${ageDays} days old)`}
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${style}`}
    >
      {label}
    </span>
  );
}
