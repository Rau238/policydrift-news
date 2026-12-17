'use client';

import React, { useState } from 'react';

export type ConfidenceLevel = 'verified' | 'reported' | 'estimated';

export interface VerificationHistoryItem {
  date: string;
  from: string;
  to: string;
  by?: string;
}

export interface SourceBadgeProps {
  sourceName: string;
  sourceUrl?: string;
  sourceType?: string;
  confidence: ConfidenceLevel;
  lastVerified: string;
  verificationHistory?: VerificationHistoryItem[];
}

const CONFIDENCE_STYLES: Record<ConfidenceLevel, string> = {
  verified: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  reported: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  estimated: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
};

export function SourceBadge({
  sourceName,
  sourceUrl,
  sourceType,
  confidence,
  lastVerified,
  verificationHistory = [],
}: SourceBadgeProps) {
  const [open, setOpen] = useState(false);
  const pillStyle = CONFIDENCE_STYLES[confidence] ?? CONFIDENCE_STYLES.reported;
  const updateCount = Array.isArray(verificationHistory) ? verificationHistory.length : 0;

  return (
    <div className="relative mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
      <span>Source:</span>
      {sourceUrl ? (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-teal-400 underline-offset-2 hover:underline"
        >
          {sourceName}
        </a>
      ) : (
        <span className="font-medium text-slate-200">{sourceName}</span>
      )}
      {sourceType && (
        <span className="inline-flex items-center rounded-full border border-slate-600/60 bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-300">
          {sourceType}
        </span>
      )}
      <span
        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${pillStyle}`}
      >
        {confidence}
      </span>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="text-slate-400 underline decoration-dotted underline-offset-2 hover:text-slate-200"
      >
        Verified {lastVerified} · {updateCount} {updateCount === 1 ? 'update' : 'updates'}
      </button>

      {open && (
        <div
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          className="absolute bottom-full left-0 z-30 mb-2 w-72 rounded-lg border border-white/15 bg-slate-900 p-3 text-xs text-slate-200 shadow-xl"
        >
          <div className="mb-1.5 font-semibold text-slate-100">
            Verification History ({updateCount})
          </div>
          {updateCount === 0 ? (
            <div className="text-slate-400">No confidence changes recorded yet.</div>
          ) : (
            <ul className="max-h-48 space-y-1.5 overflow-y-auto">
              {[...verificationHistory].reverse().map((item, idx) => (
                <li key={idx} className="border-l-2 border-slate-700 pl-2">
                  <div className="font-medium text-slate-200">
                    {item.from} → {item.to}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {item.date}
                    {item.by ? ` · ${item.by}` : ''}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
