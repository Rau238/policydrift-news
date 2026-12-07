import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { STATUS_COLORS, formatUsd } from '../../relationships/_components/RelationshipCard';
import { RelationshipLiveNews } from './RelationshipLiveNews';

export const revalidate = 3600;

const API_BASE = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';
const EMPTY_PILL = (
  <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs italic text-slate-500 dark:bg-slate-800 dark:text-slate-400">
    Data to be supplemented
  </span>
);

const CATEGORY_COLORS: Record<string, string> = {
  diplomatic: 'bg-blue-500',
  defence: 'bg-indigo-500',
  trade: 'bg-emerald-500',
  border: 'bg-orange-500',
  treaty: 'bg-teal-500',
  conflict: 'bg-rose-600',
  summit: 'bg-purple-500',
  other: 'bg-slate-400',
};

function parsePair(raw: string): [string, string] | null {
  const parts = String(raw || '').toUpperCase().split('-').filter(Boolean);
  if (parts.length !== 2 || parts[0].length !== 3 || parts[1].length !== 3) return null;
  return [parts[0], parts[1]];
}

async function fetchJson(url: string) {
  try {
    const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: { pair: string } }): Promise<Metadata> {
  const parsed = parsePair(params.pair);
  if (!parsed) return { title: 'Relationship | NewsFree365' };
  const [a, b] = parsed[0] < parsed[1] ? parsed : [parsed[1], parsed[0]];
  const rel = await fetchJson(`${API_BASE}/api/relationships/${a}-${b}`);
  const nameA = rel?.country_a_name || a;
  const nameB = rel?.country_b_name || b;
  const desc = (rel?.relationship_summary || '').trim().slice(0, 155) || `${nameA}–${nameB} bilateral relations, trade, defence, and diplomacy.`;
  return {
    title: `${nameA}–${nameB} Relations: Trade, Defence & Diplomacy | NewsFree365`,
    description: desc,
  };
}

export default async function RelationshipDetailPage({ params }: { params: { pair: string } }) {
  const parsed = parsePair(params.pair);
  if (!parsed) notFound();

  const [rawA, rawB] = parsed;
  if (rawA > rawB) {
    permanentRedirect(`/relationship/${rawB}-${rawA}`);
  }
  const canonical = `${rawA}-${rawB}`;

  const [rel, timelineData, comparisonData, newsData] = await Promise.all([
    fetchJson(`${API_BASE}/api/relationships/${canonical}`),
    fetchJson(`${API_BASE}/api/relationships/${canonical}/timeline`),
    fetchJson(`${API_BASE}/api/relationships/${canonical}/comparison`),
    fetchJson(`${API_BASE}/api/relationships/${canonical}/news?limit=10`),
  ]);

  if (!rel) notFound();

  const nameA = rel.country_a_name || rawA;
  const nameB = rel.country_b_name || rawB;
  const badgeClass = STATUS_COLORS[rel.status] || STATUS_COLORS.neutral;

  const diplo = rel.diplomatic_relations;
  const strat = rel.strategic_partnership;
  const def = rel.defence_cooperation;
  const trade = rel.trade_relations;
  const border = rel.border_disputes;
  const tensions = rel.political_tensions;
  const treaties = Array.isArray(rel.treaties) ? rel.treaties : [];

  const events = Array.isArray(timelineData?.items)
    ? timelineData.items
    : Array.isArray(timelineData)
      ? timelineData
      : [];

  const groupedByDecade = events.reduce((acc: Record<string, any[]>, ev: any) => {
    const yr = Number(ev.year || (ev.event_date ? new Date(ev.event_date).getFullYear() : 0));
    const decade = yr > 0 ? `${Math.floor(yr / 10) * 10}s` : 'Undated';
    if (!acc[decade]) acc[decade] = [];
    acc[decade].push(ev);
    return acc;
  }, {});

  const newsItems = Array.isArray(newsData?.items) ? newsData.items : Array.isArray(newsData) ? newsData : [];

  const expAB = Number(trade?.exports_a_to_b || 0);
  const expBA = Number(trade?.exports_b_to_a || 0);
  const maxExp = Math.max(expAB, expBA, 1);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${nameA}–${nameB} Relations`,
    description: (rel.relationship_summary || '').slice(0, 155),
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Header */}
      <header className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-lg font-bold text-slate-900 dark:text-white">{nameA}</span>
            <span className="text-slate-400">×</span>
            <span className="font-mono text-lg font-bold text-slate-900 dark:text-white">{nameB}</span>
            <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold uppercase ${badgeClass}`}>
              {String(rel.status || 'neutral').replace('_', ' ')}
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Last updated: {rel.updated_at ? new Date(rel.updated_at).toLocaleDateString() : 'Recently'}
          </span>
        </div>
        <div className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
          {rel.relationship_summary || EMPTY_PILL}
        </div>
      </header>

      {/* 7 Dimension Cards */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* 1. Diplomatic Relations */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">Diplomatic Relations</h2>
          {!diplo ? EMPTY_PILL : (
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              <li><strong>Established:</strong> {diplo.established_year || '—'}</li>
              <li><strong>Status:</strong> {diplo.current_status || '—'}</li>
              <li><strong>Embassies:</strong> {diplo.embassies?.a_in_b || '—'} / {diplo.embassies?.b_in_a || '—'}</li>
            </ul>
          )}
        </div>

        {/* 2. Strategic Partnership */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">Strategic Partnership</h2>
          {!strat ? EMPTY_PILL : (
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              <li><strong>Level:</strong> {strat.level || '—'}</li>
              <li><strong>Since:</strong> {strat.since_year || '—'}</li>
              <li><strong>Frameworks:</strong> {Array.isArray(strat.frameworks) && strat.frameworks.length ? strat.frameworks.join(', ') : '—'}</li>
            </ul>
          )}
        </div>

        {/* 3. Defence Cooperation */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">Defence Cooperation</h2>
          {!def ? EMPTY_PILL : (
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              <li><strong>Agreements:</strong> {Array.isArray(def.agreements) && def.agreements.length ? def.agreements.join(', ') : '—'}</li>
              <li><strong>Joint Exercises:</strong> {Array.isArray(def.joint_exercises) && def.joint_exercises.length ? def.joint_exercises.join(', ') : '—'}</li>
              <li><strong>Arms Transfers:</strong> {Array.isArray(def.arms_transfers) && def.arms_transfers.length ? def.arms_transfers.join(', ') : '—'}</li>
            </ul>
          )}
        </div>

        {/* 4. Trade Relations + Mini Bar Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">Trade Relations</h2>
          {!trade ? EMPTY_PILL : (
            <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <p><strong>Total ({trade.year || 'Latest'}):</strong> {formatUsd(trade.total_usd)}</p>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{rawA} → {rawB}</span>
                    <span>{formatUsd(expAB)}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-teal-500" style={{ width: `${Math.round((expAB / maxExp) * 100)}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{rawB} → {rawA}</span>
                    <span>{formatUsd(expBA)}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.round((expBA / maxExp) * 100)}%` }} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 5. Border Disputes */}
        <div className={`rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${border?.has_dispute ? 'border-l-4 border-l-rose-500' : ''}`}>
          <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
            {border?.has_dispute ? '⚠ Border Disputes' : 'Border Disputes'}
          </h2>
          {!border ? EMPTY_PILL : (
            <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <p><strong>Status:</strong> {border.status || 'None'}</p>
              {Array.isArray(border.disputed_areas) && border.disputed_areas.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {border.disputed_areas.map((area: string) => (
                    <span key={area} className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                      {area}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 6. Political Tensions */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">Political Tensions</h2>
          {!tensions ? EMPTY_PILL : (
            <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <p><strong>Level:</strong> <span className="uppercase font-semibold">{tensions.level || 'low'}</span></p>
              {Array.isArray(tensions.recent_issues) && tensions.recent_issues.length > 0 && (
                <ul className="list-disc pl-5 text-xs space-y-1">
                  {tensions.recent_issues.map((issue: string) => <li key={issue}>{issue}</li>)}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* 7. Treaties */}
        <div className="md:col-span-2 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">Treaties & Agreements</h2>
          {treaties.length === 0 ? EMPTY_PILL : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                  <tr>
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Year</th>
                    <th className="py-2 pr-4">Type</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {treaties.map((t: any, i: number) => (
                    <tr key={i}>
                      <td className="py-2 pr-4 font-medium text-slate-900 dark:text-white">{t.name}</td>
                      <td className="py-2 pr-4 font-mono text-xs">{t.year || '—'}</td>
                      <td className="py-2 pr-4 text-xs uppercase">{t.type || '—'}</td>
                      <td className="py-2 text-xs">{t.status || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Relationship History Timeline */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Relationship History Timeline</h2>
          <div className="flex flex-wrap gap-2 text-[11px]">
            {Object.entries(CATEGORY_COLORS).map(([cat, cls]) => (
              <span key={cat} className="inline-flex items-center gap-1 text-slate-500">
                <span className={`h-2 w-2 rounded-full ${cls}`} />
                {cat}
              </span>
            ))}
          </div>
        </div>

        {events.length === 0 ? (
          <p className="italic text-sm text-slate-400">No timeline events yet.</p>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedByDecade).map(([decade, list]: [string, any]) => (
              <div key={decade}>
                <h3 className="mb-2 font-mono text-xs font-bold uppercase text-teal-600 dark:text-teal-400">{decade}</h3>
                <div className="border-l-2 border-slate-200 pl-4 space-y-3 dark:border-slate-800">
                  {list.map((ev: any) => (
                    <div key={ev.id} className="relative">
                      <span className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ${CATEGORY_COLORS[ev.category] || CATEGORY_COLORS.other}`} />
                      <div className="text-xs text-slate-500">{ev.event_date ? String(ev.event_date).slice(0, 10) : ev.year}</div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">{ev.title}</div>
                      {ev.description && <p className="text-xs text-slate-600 dark:text-slate-400">{ev.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Comparison Panel */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Side-by-Side Comparison</h2>
        {!comparisonData?.rows?.length ? (
          EMPTY_PILL
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Metric</th>
                  <th className="py-2 pr-4">{nameA}</th>
                  <th className="py-2 pr-4">{nameB}</th>
                  <th className="py-2">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {comparisonData.rows.map((r: any, idx: number) => (
                  <tr key={idx}>
                    <td className="py-2 pr-4 font-medium text-slate-900 dark:text-white">{r.metric}</td>
                    <td className="py-2 pr-4">{r.a ?? '—'}</td>
                    <td className="py-2 pr-4">{r.b ?? '—'}</td>
                    <td className={`py-2 font-mono text-xs ${String(r.delta || '').startsWith('+') ? 'text-emerald-600' : String(r.delta || '').startsWith('-') ? 'text-rose-600' : 'text-slate-500'}`}>
                      {r.delta ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Latest Related News */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">Latest Related News</h2>
        <RelationshipLiveNews pair={canonical} initialNews={newsItems} />
      </section>

      {/* Footer Links */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-sm dark:border-slate-800">
        <Link href={`/country/${rawA}`} className="font-medium text-teal-600 hover:underline dark:text-teal-400">
          View {nameA} profile →
        </Link>
        <Link href={`/country/${rawB}`} className="font-medium text-teal-600 hover:underline dark:text-teal-400">
          View {nameB} profile →
        </Link>
      </footer>
    </main>
  );
}

