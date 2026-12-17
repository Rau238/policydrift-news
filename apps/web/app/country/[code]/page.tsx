import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { resolveCountryFromParam } from '../../../lib/country/slug';
import {
  ArrowRight,
  Building2,
  Compass,
  DollarSign,
  Globe2,
  Handshake,
  History,
  Landmark,
  Shield,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Vote,
} from 'lucide-react';
import { CountryFlag } from '../../../../../packages/ui/src/components/CountryFlag';
import CountryLiveNews, { CountryNewsItem } from './CountryLiveNews';
import CountryIntelligenceDetails from './CountryIntelligenceDetails';
import UpcomingSummits from './UpcomingSummits';

export const dynamic = 'force-dynamic';

interface CountrySource {
  id?: number;
  field_name?: string;
  source_name?: string;
  source_url?: string;
  last_updated?: string;
  updated_at?: string;
}

interface HistoricalDevelopment {
  year?: number | string;
  event?: string;
  impact?: string;
  type?: string;
}

interface TreatyItem {
  name?: string;
  year?: number | string;
  type?: string;
  status?: string;
}

interface PoliticalTensions {
  level?: string;
  recent_issues?: string[];
  sanctions_imposed?: string[];
}

interface SanctionsData {
  count?: number;
  top_entities?: Array<string | { name?: string }>;
  last_checked?: string;
  source_url?: string;
}

interface TradePartner {
  country?: string;
  name?: string;
  share?: string | number;
  value?: string | number;
}

interface ImportsExportsData {
  exports_usd?: number;
  imports_usd?: number;
  prev_exports_usd?: number;
  prev_imports_usd?: number;
  years?: Array<{ year?: number | string; exports?: number; imports?: number }>;
  top_partners?: Array<string | TradePartner>;
  summary?: string;
}

interface CountryProfile {
  head_of_state?: string | { name?: string; title?: string } | null;
  head_of_government?: string | { name?: string; title?: string } | null;
  historical_developments?: HistoricalDevelopment[] | string | null;
  treaties?: TreatyItem[] | string | null;
  political_system?: string | Record<string, unknown> | null;
  political_parties?: Array<string | { name?: string; ideology?: string }> | string | null;
  elections?: string | Record<string, unknown> | Array<unknown> | null;
  political_tensions?: PoliticalTensions | string | null;
  sanctions?: SanctionsData | string | null;
  imports_exports?: ImportsExportsData | string | null;
  [key: string]: unknown;
}

interface HistoricalEvent {
  id: number;
  country_code: string;
  year: number;
  event_title: string;
  description: string;
}

interface SecurityEventItem {
  id: number;
  event_date: string;
  event_type?: string | null;
  actor1?: string | null;
  actor2?: string | null;
  fatalities?: number;
  description?: string | null;
}

interface CountryData {
  code: string;
  name_en?: string;
  region?: string;
  updated_at?: string;
  profile?: CountryProfile | null;
  events?: HistoricalEvent[];
  sources?: CountrySource[];
}

const API_BASE =
  process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

function safeJson<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function formatDate(value?: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function findSourceMeta(
  sources: CountrySource[] | undefined,
  fieldNames: string[],
  fallbackUpdated?: string
): { source: string; updated: string | null } {
  const list = Array.isArray(sources) ? sources : [];
  const match = list.find(
    (s) => s.field_name && fieldNames.includes(s.field_name.toLowerCase())
  );
  const source = match?.source_name || 'NewsFree365 Country Registry';
  const updated = formatDate(match?.last_updated || match?.updated_at || fallbackUpdated);
  return { source, updated };
}

function EmptyState({ label = 'No records available yet for this section.' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3.5 text-sm text-slate-600 shadow-sm">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500">
        i
      </span>
      <span>{label}</span>
    </div>
  );
}

function SectionMeta({ source, updated }: { source: string; updated: string | null }) {
  return (
    <p className="text-xs text-slate-400">
      Source: <span className="font-medium text-slate-300">{source}</span>
      {updated ? (
        <>
          {' '}
          · Last updated: <time>{updated}</time>
        </>
      ) : null}
    </p>
  );
}

async function fetchCountryData(code: string): Promise<CountryData | null> {
  try {
    const res = await fetch(`${API_BASE}/api/countries/${code}/summary`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as CountryData;
  } catch {
    return null;
  }
}

async function fetchCountryNews(code: string): Promise<CountryNewsItem[]> {
  try {
    const res = await fetch(`${API_BASE}/api/countries/${code}/news?limit=10`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.news) ? data.news : [];
  } catch {
    return [];
  }
}

async function fetchCountrySecurity(code: string): Promise<SecurityEventItem[]> {
  try {
    const res = await fetch(`${API_BASE}/api/security/country/${code}?days=30`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.events) ? data.events.slice(0, 3) : [];
  } catch {
    return [];
  }
}

function renderLeaderCard(
  roleLabel: string,
  value: string | { name?: string; title?: string } | null | undefined
) {
  const parsed =
    typeof value === 'string'
      ? safeJson<{ name?: string; title?: string } | string>(value, value)
      : value;

  const name =
    typeof parsed === 'string'
      ? parsed.trim()
      : parsed && typeof parsed === 'object'
        ? parsed.name?.trim()
        : '';
  const title =
    parsed && typeof parsed === 'object' && parsed.title ? parsed.title.trim() : roleLabel;

  return (
    <div className="rounded-xl border border-slate-200 border-t-4 border-t-blue-500 bg-white p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-blue-600">{roleLabel}</p>
      {name ? (
        <div className="mt-2">
          <p className="text-lg font-bold text-slate-900">{name}</p>
          <p className="mt-0.5 text-xs font-medium text-slate-600">{title}</p>
        </div>
      ) : (
        <span className="mt-2 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
          Data to be supplemented
        </span>
      )}
    </div>
  );
}

function getSeverityBadgeClass(level?: string): string {
  const norm = (level || '').toLowerCase();
  if (norm === 'critical') return 'bg-red-100 text-red-800 border-red-200';
  if (norm === 'high') return 'bg-orange-100 text-orange-800 border-orange-200';
  if (norm === 'elevated') return 'bg-amber-100 text-amber-800 border-amber-200';
  if (norm === 'moderate') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  if (norm === 'low') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  return 'bg-gray-100 text-slate-300 border-slate-200';
}

function getTreatyStatusClass(status?: string): string {
  const norm = (status || '').toLowerCase();
  if (norm.includes('active') || norm.includes('ratified') || norm.includes('in force')) {
    return 'bg-emerald-100 text-emerald-800';
  }
  if (norm.includes('pending') || norm.includes('signed') || norm.includes('negotiation')) {
    return 'bg-amber-100 text-amber-800';
  }
  if (norm.includes('suspended') || norm.includes('terminated') || norm.includes('withdrawn')) {
    return 'bg-red-100 text-red-800';
  }
  return 'bg-gray-100 text-slate-300';
}

async function fetchCountryRelationships(code: string): Promise<any[]> {
  try {
    const res = await fetch(`${API_BASE}/api/relationships?q=${encodeURIComponent(code)}&limit=50`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.data)
      ? data.data
      : Array.isArray(data.items)
        ? data.items
        : Array.isArray(data)
          ? data
          : [];
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code: rawCode } = await params;
  const resolved = await resolveCountryFromParam(rawCode, API_BASE);
  if (!resolved) {
    return {
      title: 'Country Not Found | PolicyDrift',
    };
  }

  const title = `${resolved.name} — Geopolitical & Policy Dossier | PolicyDrift`;
  const description = `Live policy intelligence, macroeconomic indicators, treaties, security developments, and geopolitical news for ${resolved.name}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/country/${resolved.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/country/${resolved.slug}`,
      type: 'article',
    },
  };
}

export default async function CountryPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code: rawCode } = await params;
  const resolved = await resolveCountryFromParam(rawCode, API_BASE);
  if (!resolved) {
    notFound();
  }
  if (!resolved.isCanonical) {
    permanentRedirect(`/country/${resolved.slug}`);
  }
  const code = resolved.code;

  const [country, initialNews, securityEvents, relationships] = await Promise.all([
    fetchCountryData(code),
    fetchCountryNews(code),
    fetchCountrySecurity(code),
    fetchCountryRelationships(code),
  ]);

  if (!country || (country as any).is_active === 0 || (country as any).is_active === false) {
    notFound();
  }

  const profile: CountryProfile = country?.profile || {};
  const sources = country?.sources || [];
  const countryEvents = Array.isArray(country?.events) ? country.events : [];
  const fallbackUpdated = country?.updated_at;

  // Parse profile JSON fields safely
  const historicalDevs = safeJson<HistoricalDevelopment[]>(
    profile.historical_developments,
    []
  );
  const validHistoricalDevs = Array.isArray(historicalDevs) ? historicalDevs : [];

  // Group historical developments by decade
  const devsByDecade = validHistoricalDevs.reduce<Record<string, HistoricalDevelopment[]>>(
    (acc, item) => {
      const yr = Number(item?.year);
      const decade = Number.isFinite(yr) ? `${Math.floor(yr / 10) * 10}s` : 'Other';
      if (!acc[decade]) acc[decade] = [];
      acc[decade].push(item);
      return acc;
    },
    {}
  );
  const sortedDecades = Object.keys(devsByDecade).sort((a, b) => {
    if (a === 'Other') return 1;
    if (b === 'Other') return -1;
    return parseInt(b, 10) - parseInt(a, 10);
  });

  const treaties = safeJson<TreatyItem[]>(profile.treaties, []);
  const validTreaties = Array.isArray(treaties) ? treaties : [];

  const tensions = safeJson<PoliticalTensions | null>(profile.political_tensions, null);
  const sanctions = safeJson<SanctionsData | null>(profile.sanctions, null);
  const trade = safeJson<ImportsExportsData | null>(profile.imports_exports, null);

  // Module 8: Major political changes
  const explicitChanges = validHistoricalDevs.filter(
    (d) => (d.type || '').toLowerCase() === 'political_change'
  );
  const impactChanges = validHistoricalDevs.filter(
    (d) => typeof d.impact === 'string' && d.impact.trim().length > 0
  );
  const majorChanges =
    explicitChanges.length > 0
      ? explicitChanges
      : impactChanges.length > 0
        ? impactChanges
        : [...validHistoricalDevs]
          .sort((a, b) => Number(b.year || 0) - Number(a.year || 0))
          .slice(0, 5);

  // Module 9: Trade developments
  const tradeTreaties = validTreaties.filter((t) =>
    (t.type || '').toLowerCase().includes('trade')
  );
  const tradeTimelineEvents = validHistoricalDevs.filter(
    (d) =>
      (d.event || '').toLowerCase().includes('trade') ||
      (d.impact || '').toLowerCase().includes('trade')
  );
  const tradeCountryEvents = countryEvents.filter(
    (e) =>
      (e.event_title || '').toLowerCase().includes('trade') ||
      (e.description || '').toLowerCase().includes('trade')
  );

  // YoY trade calculation if two years of data exist
  let yoyExportPct: string | null = null;
  if (trade?.years && Array.isArray(trade.years) && trade.years.length >= 2) {
    const sorted = [...trade.years].sort(
      (a, b) => Number(b.year || 0) - Number(a.year || 0)
    );
    const curr = Number(sorted[0]?.exports);
    const prev = Number(sorted[1]?.exports);
    if (Number.isFinite(curr) && Number.isFinite(prev) && prev > 0) {
      const pct = ((curr - prev) / prev) * 100;
      yoyExportPct = `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
    }
  } else if (
    typeof trade?.exports_usd === 'number' &&
    typeof trade?.prev_exports_usd === 'number' &&
    trade.prev_exports_usd > 0
  ) {
    const pct = ((trade.exports_usd - trade.prev_exports_usd) / trade.prev_exports_usd) * 100;
    yoyExportPct = `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
  }

  const newsMeta = findSourceMeta(sources, ['news', 'country_news'], fallbackUpdated);
  const leadersMeta = findSourceMeta(
    sources,
    ['head_of_state', 'head_of_government', 'leadership'],
    fallbackUpdated
  );
  const histDevMeta = findSourceMeta(sources, ['historical_developments'], fallbackUpdated);
  const treatiesMeta = findSourceMeta(sources, ['treaties'], fallbackUpdated);
  const govMeta = findSourceMeta(
    sources,
    ['political_system', 'political_parties', 'elections'],
    fallbackUpdated
  );
  const tensionsMeta = findSourceMeta(sources, ['political_tensions'], fallbackUpdated);
  const sanctionsMeta = findSourceMeta(sources, ['sanctions'], fallbackUpdated);
  const changesMeta = findSourceMeta(
    sources,
    ['political_changes', 'historical_developments'],
    fallbackUpdated
  );
  const tradeMeta = findSourceMeta(sources, ['imports_exports', 'trade'], fallbackUpdated);

  const hasGovData = Boolean(
    profile.political_system || profile.political_parties || profile.elections
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg sm:p-8">
          <img
            src="/images/desk/world-map.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 h-64 -translate-y-1/2 opacity-25 select-none"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-1/3 top-1/2 -translate-y-1/2 text-8xl font-black tracking-widest text-white/[0.04] select-none"
          >
            {code}
          </span>
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/10 shadow-inner">
                <CountryFlag iso={(country as any)?.code_alpha2 || code} size={44} />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-white/15 px-2.5 py-0.5 text-xs font-semibold tracking-wider text-slate-100 uppercase">
                    {code}
                  </span>
                  {country?.region && (
                    <span className="inline-flex items-center rounded-md bg-sky-500/20 px-2.5 py-0.5 text-xs font-medium text-sky-200">
                      {country.region}
                      {(country as any)?.subregion ? ` · ${(country as any).subregion}` : ''}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    {country?.name_en ? country.name_en : `${code} — Country Profile`}
                  </h1>
                  {(country as any)?.name_local && (
                    <span className="text-base font-medium text-indigo-200/90 sm:text-lg">
                      {(country as any).name_local}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/map"
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-500"
              >
                <span>View on World Map</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/security"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <span>Security Feed</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-3 lg:items-start">
          <div className="space-y-8 lg:col-span-2">
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">Head of State &amp; Head of Government</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {renderLeaderCard('Head of State', profile.head_of_state)}
                {renderLeaderCard('Head of Government', profile.head_of_government)}
              </div>
            </section>

            {/* Overview, Capital & Governance */}
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Overview &amp; Governance</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 border-t-4 border-t-sky-500 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-600">Capital</p>
                    <Building2 className="h-4 w-4 text-sky-500" />
                  </div>
                  <p className="mt-1.5 text-base font-bold text-slate-900">{String(profile.capital || 'Not specified')}</p>
                </div>
                <div className="rounded-xl border border-slate-200 border-t-4 border-t-indigo-500 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Political System</p>
                    <Landmark className="h-4 w-4 text-indigo-500" />
                  </div>
                  <p className="mt-1.5 text-sm font-bold leading-snug text-slate-900">{String(profile.political_system || 'Not specified')}</p>
                </div>
                <div className="rounded-xl border border-slate-200 border-t-4 border-t-emerald-500 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">Data Completeness</p>
                    <span className="text-xs font-bold text-emerald-700">
                      {profile.data_completeness != null ? `${profile.data_completeness}%` : '—'}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${Math.min(100, Math.max(0, Number(profile.data_completeness || 0)))}%` }}
                    />
                  </div>
                </div>
              </div>
              {Boolean(profile.overview) && (
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-indigo-500 bg-white p-5 text-sm leading-relaxed text-slate-700 shadow-sm">
                  {String(profile.overview)}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                {Boolean(profile.political_parties) && (() => {
                  const parties = safeJson<string[]>(profile.political_parties, []);
                  const list =
                    Array.isArray(parties) && parties.length > 0
                      ? parties
                      : String(profile.political_parties)
                          .split(/,(?![^(]*\))/)
                          .map((s) => s.trim())
                          .filter(Boolean);
                  return (
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                      <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">Political Parties</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {list.map((p, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center rounded-lg border border-violet-200 bg-violet-50/80 px-2.5 py-1 text-xs font-medium text-violet-900"
                          >
                            {String(p)}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}
                {Boolean(profile.elections) && (() => {
                  const elec = safeJson<Record<string, unknown> | null>(profile.elections, null);
                  const elecItems =
                    !elec || typeof elec !== 'object'
                      ? String(profile.elections)
                          .split(';')
                          .map((s) => s.trim())
                          .filter(Boolean)
                      : [];
                  return (
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">Elections</p>
                        <Vote className="h-4 w-4 text-amber-500" />
                      </div>
                      {elec && typeof elec === 'object' ? (
                        <dl className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                          {Object.entries(elec).map(([k, v]) => (
                            <div key={k} className="rounded-lg bg-amber-50/70 px-2.5 py-1.5">
                              <dt className="font-semibold capitalize text-amber-800">{k.replace(/_/g, ' ')}</dt>
                              <dd className="text-slate-700">{String(v)}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : (
                        <ul className="mt-3 space-y-2">
                          {elecItems.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })()}
              </div>
              {Boolean(profile.geography) && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Compass className="h-4 w-4 text-teal-600" />
                    <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Geography</p>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{String(profile.geography)}</p>
                </div>
              )}
            </section>

            {/* Economy, Military & Sanctions */}
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Economy, Military &amp; Sanctions</h2>
              <div className="grid gap-4 lg:grid-cols-3">
                {/* Economy & GDP */}
                {(() => {
                  const econ = safeJson<Record<string, unknown> | null>(profile.economy_gdp, null);
                  const gdpVal = Number(econ?.gdp_nominal_usd || econ?.gdp_usd || econ?.gdp || 0);
                  const gdpStr = !gdpVal
                    ? '—'
                    : gdpVal >= 1e12
                      ? `$${(gdpVal / 1e12).toFixed(2)}T`
                      : `$${(gdpVal / 1e9).toFixed(1)}B`;
                  return (
                    <div className="flex flex-col rounded-xl border border-slate-200 border-t-4 border-t-emerald-500 bg-white p-5 shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <DollarSign className="h-4 w-4 text-emerald-600" />
                          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Economy &amp; GDP</p>
                        </div>
                        {Boolean(econ?.year) && (
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            {String(econ?.year)}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-3 text-xs">
                        <div>
                          <span className="text-slate-500">GDP (Nominal)</span>
                          <p className="mt-0.5 text-base font-bold text-slate-900">{gdpStr}</p>
                        </div>
                        <div>
                          <span className="text-slate-500">GDP Per Capita</span>
                          <p className="mt-0.5 text-sm font-semibold text-slate-800">
                            {econ?.gdp_per_capita_usd ? `$${Number(econ.gdp_per_capita_usd).toLocaleString()}` : '—'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">GDP Growth</span>
                          <p className="mt-0.5 flex items-center gap-1 font-semibold text-emerald-700">
                            {econ?.gdp_growth_pct != null ? (
                              <>
                                <TrendingUp className="h-3.5 w-3.5" />
                                <span>{String(econ.gdp_growth_pct)}%</span>
                              </>
                            ) : (
                              '—'
                            )}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">Inflation</span>
                          <p className="mt-0.5 font-semibold text-slate-800">
                            {econ?.inflation_pct != null ? `${econ.inflation_pct}%` : '—'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">Unemployment</span>
                          <p className="mt-0.5 font-semibold text-slate-800">
                            {econ?.unemployment_pct != null ? `${econ.unemployment_pct}%` : '—'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">Currency</span>
                          <p className="mt-0.5 font-semibold text-slate-800">{econ?.currency ? String(econ.currency) : '—'}</p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Defence & Military */}
                {(() => {
                  const mil = safeJson<Record<string, unknown> | null>(profile.military_expenditure, null);
                  const milVal = Number(mil?.budget_usd || mil?.usd || mil?.amount_usd || 0);
                  const milStr = !milVal
                    ? '—'
                    : milVal >= 1e12
                      ? `$${(milVal / 1e12).toFixed(2)}T`
                      : `$${(milVal / 1e9).toFixed(1)}B`;
                  const pctGdp = mil?.pct_of_gdp ?? mil?.pct_gdp;
                  return (
                    <div className="flex flex-col rounded-xl border border-slate-200 border-t-4 border-t-sky-500 bg-white p-5 shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Shield className="h-4 w-4 text-sky-600" />
                          <p className="text-xs font-bold uppercase tracking-wider text-sky-600">Defence &amp; Military</p>
                        </div>
                        {Boolean(mil?.year) && (
                          <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                            {String(mil?.year)}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-3 text-xs">
                        <div>
                          <span className="text-slate-500">Military Budget</span>
                          <p className="mt-0.5 text-base font-bold text-slate-900">{milStr}</p>
                        </div>
                        <div>
                          <span className="text-slate-500">% of GDP</span>
                          <p className="mt-0.5 text-sm font-semibold text-slate-800">{pctGdp != null ? `${pctGdp}%` : '—'}</p>
                        </div>
                        <div>
                          <span className="text-slate-500">Active Personnel</span>
                          <p className="mt-0.5 font-semibold text-slate-800">
                            {mil?.active_personnel ? Number(mil.active_personnel).toLocaleString() : '—'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">Reserve Personnel</span>
                          <p className="mt-0.5 font-semibold text-slate-800">
                            {mil?.reserve_personnel ? Number(mil.reserve_personnel).toLocaleString() : '—'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Sanctions */}
                {(() => {
                  const count = sanctions?.count ?? 0;
                  const isClear = count === 0;
                  const imposedBy = Array.isArray((sanctions as any)?.imposed_by)
                    ? ((sanctions as any).imposed_by as string[]).filter((x) => x && x.toLowerCase() !== 'none')
                    : [];
                  const summary = (sanctions as any)?.summary ? String((sanctions as any).summary) : '';
                  return (
                    <div
                      className={`flex flex-col rounded-xl border border-slate-200 border-t-4 ${
                        isClear ? 'border-t-emerald-500' : 'border-t-rose-500'
                      } bg-white p-5 shadow-sm space-y-3`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          {isClear ? (
                            <ShieldCheck className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <ShieldAlert className="h-4 w-4 text-rose-600" />
                          )}
                          <p className={`text-xs font-bold uppercase tracking-wider ${isClear ? 'text-emerald-600' : 'text-rose-600'}`}>
                            Sanctions
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isClear ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {sanctions?.count != null ? `${sanctions.count} tracked` : 'None'}
                        </span>
                      </div>
                      {summary ? (
                        <p className="text-xs leading-relaxed text-slate-600">{summary}</p>
                      ) : !Array.isArray(sanctions?.top_entities) || sanctions.top_entities.length === 0 ? (
                        <p className="text-xs text-slate-500">No active sanctioned entities listed.</p>
                      ) : null}
                      {imposedBy.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {imposedBy.map((imp, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-800"
                            >
                              {imp}
                            </span>
                          ))}
                        </div>
                      )}
                      {Array.isArray(sanctions?.top_entities) && sanctions.top_entities.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {sanctions.top_entities.slice(0, 6).map((ent, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center rounded-md border border-rose-200 bg-rose-50/70 px-2 py-0.5 text-xs font-medium text-rose-800"
                            >
                              {typeof ent === 'string' ? ent : ent?.name || 'Entity'}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
              {Boolean(trade?.exports_usd || trade?.imports_usd) && (() => {
                const formatUsd = (val: unknown) => {
                  const n = Number(val || 0);
                  if (!n) return '—';
                  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
                  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
                  return `$${(n / 1e6).toFixed(1)}M`;
                };
                const exp = Number(trade?.exports_usd || 0);
                const imp = Number(trade?.imports_usd || 0);
                const balance = exp && imp ? exp - imp : null;
                const partners = Array.isArray(trade?.top_partners) ? trade.top_partners : [];
                return (
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Globe2 className="h-4 w-4 text-blue-600" />
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-700">Trade &amp; Commerce</p>
                      </div>
                      {Boolean((trade as any)?.year) && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          {String((trade as any)?.year)}
                        </span>
                      )}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 p-3.5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Total Exports</p>
                        <p className="mt-1 text-xl font-bold text-emerald-800">{formatUsd(exp)}</p>
                      </div>
                      <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-3.5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Total Imports</p>
                        <p className="mt-1 text-xl font-bold text-blue-800">{formatUsd(imp)}</p>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Trade Balance</p>
                        <p className={`mt-1 text-xl font-bold ${balance == null ? 'text-slate-700' : balance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {balance == null
                            ? '—'
                            : `${balance >= 0 ? '+' : '-'}${formatUsd(Math.abs(balance))}`}
                        </p>
                      </div>
                    </div>
                    {partners.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs font-semibold text-slate-500">Top Partners:</span>
                        {partners.map((p, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700"
                          >
                            {typeof p === 'string' ? p : p?.country || p?.name || 'Partner'}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </section>

            {/* Diplomacy & International Relations */}
            {Boolean(profile.international_relations) && (
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Handshake className="h-5 w-5 text-blue-600" />
                    <h2 className="text-xl font-bold text-slate-900">Diplomacy &amp; International Relations</h2>
                  </div>
                  <Link
                    href={`/relationships?search=${encodeURIComponent(code)}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <span>View bilateral relationships</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-700 shadow-sm">
                  {String(profile.international_relations)}
                </div>
              </section>
            )}

            {/* Bilateral Relationships & International Organizations */}
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-xl font-bold text-slate-900">
                    Bilateral Relationships ({relationships.length})
                  </h2>
                  <Link
                    href={`/relationships?search=${encodeURIComponent(code)}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <span>View all</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {relationships.length > 0 ? (
                  <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-sm">
                    {relationships.slice(0, 6).map((rel: any, i: number) => {
                      const a = String(rel.country_a || '').toUpperCase();
                      const b = String(rel.country_b || '').toUpperCase();
                      const pair = a < b ? `${a}-${b}` : `${b}-${a}`;
                      const st = String(rel.status || 'neutral').toLowerCase();
                      const badgeCls =
                        st === 'allied'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : st === 'friendly'
                            ? 'bg-teal-50 text-teal-700 border-teal-200'
                            : st === 'tense'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : st === 'hostile' || st === 'at_war'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200';
                      return (
                        <li key={rel.id || pair || i} className="flex items-center justify-between px-4 py-3 text-sm hover:bg-slate-50/70 transition-colors">
                          <span className="font-semibold text-slate-900">{pair}</span>
                          <div className="flex items-center gap-3">
                            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeCls}`}>
                              {st.replace('_', ' ')}
                            </span>
                            <Link
                              href={`/relationship/${pair}`}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                            >
                              <span>Open</span>
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <EmptyState />
                )}
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-slate-900">
                  International Organizations ({Array.isArray((country as any)?.organizations) ? (country as any).organizations.length : 0})
                </h2>
                {Array.isArray((country as any)?.organizations) && (country as any).organizations.length > 0 ? (
                  <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    {(country as any).organizations.map((org: any, i: number) => (
                      <span
                        key={org.id || i}
                        className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
                      >
                        {org.org_name || org.org_code || org.name || org.organization_name || 'Organization'}
                        {(org.member_since || org.joined_year || org.since)
                          ? ` (since ${org.member_since || org.joined_year || org.since})`
                          : ''}
                      </span>
                    ))}
                  </div>
                ) : (
                  <EmptyState />
                )}
              </section>
            </div>

            {/* Historical Developments & Key Events */}
            {(validHistoricalDevs.length > 0 || countryEvents.length > 0) && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="h-5 w-5 text-indigo-600" />
                    <h2 className="text-xl font-bold text-slate-900">
                      Historical Developments &amp; Key Events ({validHistoricalDevs.length + countryEvents.length})
                    </h2>
                  </div>
                </div>
                <div className="max-h-[420px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <ol className="relative space-y-5 pl-7 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    {validHistoricalDevs.map((item, idx) => (
                      <li key={`dev-${idx}`} className="relative">
                        <span className="absolute -left-7 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-indigo-500 shadow-sm ring-2 ring-indigo-100" />
                        <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/30">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-xs font-bold text-indigo-800">
                              {item.year || '—'}
                            </span>
                            <p className="text-sm font-semibold text-slate-900">{(item as any).title || item.event}</p>
                            {item.type && (
                              <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
                                {item.type}
                              </span>
                            )}
                          </div>
                          {((item as any).description || item.impact) && (
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              {(item as any).description || `Impact: ${item.impact}`}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                    {countryEvents.map((ev: any, idx: number) => {
                      const rawYear = ev.event_year ?? ev.year;
                      const yearNum = Number(rawYear);
                      const yearLabel = !rawYear
                        ? '—'
                        : Number.isFinite(yearNum) && yearNum < 0
                          ? `${Math.abs(yearNum)} BCE`
                          : String(rawYear);
                      return (
                        <li key={`ev-${ev.id || idx}`} className="relative">
                          <span className="absolute -left-7 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-emerald-500 shadow-sm ring-2 ring-emerald-100" />
                          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3 transition hover:border-emerald-200 hover:bg-emerald-50/30">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-800">
                                {yearLabel}
                              </span>
                              <p className="text-sm font-semibold text-slate-900">
                                {ev.event_title || ev.title || ev.event}
                              </p>
                              {ev.category && (
                                <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
                                  {ev.category}
                                </span>
                              )}
                            </div>
                            {ev.description && (
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">{ev.description}</p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </section>
            )}

            <CountryIntelligenceDetails profile={profile} sections={(country as any)?.sections || {}} />

            <UpcomingSummits countryCode={String((country as any)?.iso_alpha3 || country?.code || code)} />

            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-bold text-slate-900">Security Developments</h2>
                <Link
                  href="/security"
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  <span>View all global events</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {securityEvents.length === 0 ? (
                <EmptyState />
              ) : (
                <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-sm">
                  {securityEvents.map((ev) => (
                    <li key={ev.id} className="p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-block rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
                          {ev.event_type || 'Security Event'}
                        </span>
                        <span className="text-xs text-slate-500">
                          {formatDate(ev.event_date) || ev.event_date}
                          {typeof ev.fatalities === 'number' && ev.fatalities > 0
                            ? ` · ${ev.fatalities} fatalities`
                            : ''}
                        </span>
                      </div>
                      {ev.description && (
                        <p className="mt-2 text-sm text-slate-700">{ev.description}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="space-y-3 lg:col-span-1 lg:sticky lg:top-6">
            <h2 className="text-xl font-bold text-slate-900">Latest Country-Related News</h2>
            <CountryLiveNews code={code} initialNews={initialNews} />
          </aside>
        </div>
      </main>
    </div>
  );
}
