import Link from 'next/link';

export const STATUS_COLORS: Record<string, string> = {
  allied: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  friendly: 'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  tense: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  hostile: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
  at_war: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
};

export function formatUsd(amount: number | string | null | undefined): string {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return 'Data to be supplemented';
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
  return `$${num.toLocaleString()}`;
}

export interface RelationshipSummaryItem {
  country_a: string;
  country_b: string;
  country_a_name?: string;
  country_b_name?: string;
  country_a_flag?: string | null;
  country_b_flag?: string | null;
  status: string;
  relationship_summary?: string | null;
  trade_relations?: { total_usd?: number } | null;
  latest_event_year?: number | null;
}

export function RelationshipCard({ item }: { item: RelationshipSummaryItem }) {
  const a = String(item.country_a).toUpperCase();
  const b = String(item.country_b).toUpperCase();
  const [first, second] = a < b ? [a, b] : [b, a];
  const badgeClass = STATUS_COLORS[item.status] || STATUS_COLORS.neutral;
  const summary = (item.relationship_summary || '').trim();
  const truncated = summary.length > 140 ? `${summary.slice(0, 140)}...` : summary || 'Data to be supplemented';

  return (
    <Link
      href={`/relationship/${first}-${second}`}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-teal-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {item.country_a_flag ? (
              <img src={item.country_a_flag} alt={a} className="h-5 w-7 rounded object-cover border border-slate-200 dark:border-slate-700" />
            ) : (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">{a}</span>
            )}
            <span className="text-xs text-slate-400">×</span>
            {item.country_b_flag ? (
              <img src={item.country_b_flag} alt={b} className="h-5 w-7 rounded object-cover border border-slate-200 dark:border-slate-700" />
            ) : (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">{b}</span>
            )}
          </div>
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${badgeClass}`}>
            {String(item.status || 'neutral').replace('_', ' ')}
          </span>
        </div>

        <h3 className="mt-3 font-semibold text-slate-900 group-hover:text-teal-600 dark:text-white dark:group-hover:text-teal-400">
          {item.country_a_name || a} – {item.country_b_name || b}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {truncated}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span>Trade: <strong className="text-slate-800 dark:text-slate-200">{formatUsd(item.trade_relations?.total_usd)}</strong></span>
        <span>{item.latest_event_year ? `Latest: ${item.latest_event_year}` : ''}</span>
      </div>
    </Link>
  );
}
