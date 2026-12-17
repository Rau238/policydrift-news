import React from 'react';
import {
  Activity,
  AlertTriangle,
  Calendar,
  Coins,
  Construction,
  Drama,
  ExternalLink,
  Map as MapIcon,
  Radio,
  Scale,
  Scroll,
  Shield,
  Users,
  Zap,
} from 'lucide-react';
import { KeyNumbers, KeyNumber } from './KeyNumbers';
import { EmptySection } from './EmptySection';

export interface PublicEntry {
  id: number;
  headline: string;
  summary?: string | null;
  body: string;
  why_it_matters: string;
  outlook: string;
  key_numbers?: KeyNumber[] | null;
  source_name: string;
  source_url: string;
  as_of: string;
  confidence: 'verified' | 'reported' | 'estimated';
  updated_at?: string;
}

export interface PublicSectionMeta {
  key: string;
  label: string;
  tab_group: string;
  icon: string;
  color: string;
  sort_order: number;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  'alert-triangle': AlertTriangle,
  users: Users,
  map: MapIcon,
  activity: Activity,
  scale: Scale,
  zap: Zap,
  construction: Construction,
  coins: Coins,
  shield: Shield,
  scroll: Scroll,
  drama: Drama,
  radio: Radio,
  calendar: Calendar,
};

const CONFIDENCE_BADGE: Record<string, string> = {
  verified: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  reported: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  estimated: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
};

const CONFIDENCE_TOOLTIP: Record<string, string> = {
  verified: 'Verified against primary official or multi-source records.',
  reported: 'Reported by credible secondary or institutional sources.',
  estimated: 'Estimated from partial data or analytical models.',
};

export function formatMonthYear(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function SectionView({
  entry,
  sectionMeta,
}: {
  entry?: PublicEntry | null;
  sectionMeta: PublicSectionMeta;
}) {
  if (!entry) {
    return <EmptySection />;
  }

  const Icon = ICON_MAP[sectionMeta.icon] || Activity;
  const conf = String(entry.confidence || 'reported').toLowerCase();
  const badgeStyle = CONFIDENCE_BADGE[conf] || CONFIDENCE_BADGE.reported;
  const confLabel = conf.charAt(0).toUpperCase() + conf.slice(1);

  return (
    <article className="space-y-4 rounded-xl border border-slate-800/80 bg-slate-900/50 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Icon className="h-5 w-5 shrink-0 text-teal-400" />
          <h3 className="text-base font-semibold text-white">{entry.headline}</h3>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span
            title={CONFIDENCE_TOOLTIP[conf] || ''}
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold ${badgeStyle}`}
          >
            {confLabel}
          </span>
          <span className="text-slate-400">{formatMonthYear(entry.as_of)}</span>
        </div>
      </div>

      <KeyNumbers items={entry.key_numbers} />

      {entry.summary && (
        <p className="text-sm leading-relaxed text-slate-300">{entry.summary}</p>
      )}

      <div className="rounded-r-lg border-l-4 border-teal-500 bg-slate-950/60 px-4 py-3">
        <div className="text-xs font-semibold uppercase tracking-wide text-teal-400">
          Why it matters
        </div>
        <p className="mt-1 text-sm leading-relaxed text-slate-200">{entry.why_it_matters}</p>
      </div>

      <div className="space-y-2">
        <details className="rounded-lg border border-slate-800 bg-slate-950/40 px-3 py-2">
          <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-medium text-slate-200">
            Outlook &amp; what to watch
          </summary>
          <p className="pb-2 text-sm leading-relaxed text-slate-300">{entry.outlook}</p>
        </details>

        <details className="rounded-lg border border-slate-800 bg-slate-950/40 px-3 py-2">
          <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-medium text-slate-200">
            Full detail
          </summary>
          <p className="pb-2 text-sm leading-relaxed text-slate-300">{entry.body}</p>
        </details>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          <span>Source: {entry.source_name}</span>
          <a
            href={entry.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1 font-medium text-teal-400 hover:underline sm:min-h-0"
          >
            View source <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <span>Verified {formatMonthYear(entry.as_of)}</span>
      </footer>
    </article>
  );
}
