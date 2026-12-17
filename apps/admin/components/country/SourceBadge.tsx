import React from 'react';

export type ConfidenceLevel = 'verified' | 'reported' | 'estimated';

export interface SourceBadgeProps {
  sourceName: string;
  sourceUrl?: string;
  confidence: ConfidenceLevel;
  lastVerified: string;
}

const CONFIDENCE_STYLES: Record<ConfidenceLevel, string> = {
  verified: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  reported: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  estimated: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
};

export function SourceBadge({
  sourceName,
  sourceUrl,
  confidence,
  lastVerified,
}: SourceBadgeProps) {
  const pillStyle = CONFIDENCE_STYLES[confidence] ?? CONFIDENCE_STYLES.reported;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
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
      <span
        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${pillStyle}`}
      >
        {confidence}
      </span>
      <span className="text-slate-500">• Verified {lastVerified}</span>
    </div>
  );
}
