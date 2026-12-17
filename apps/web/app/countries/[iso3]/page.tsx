import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DataSourceLabel } from '@/components/DataSourceLabel';

export const dynamic = 'force-dynamic';

const TOP_50_COUNTRIES = [
  'USA', 'CHN', 'IND', 'DEU', 'GBR', 'FRA', 'JPN', 'ITA', 'CAN', 'BRA',
  'RUS', 'KOR', 'AUS', 'ESP', 'MEX', 'IDN', 'NLD', 'SAU', 'TUR', 'CHE',
  'POL', 'ARG', 'SWE', 'BEL', 'THA', 'IRL', 'NOR', 'ISR', 'ARE', 'SGP',
  'MYS', 'VNM', 'PHL', 'EGY', 'ZAF', 'NGA', 'PAK', 'BGD', 'UKR', 'IRN',
  'IRQ', 'COL', 'CHL', 'FIN', 'DNK', 'AUT', 'GRC', 'PRT', 'CZE', 'ROU',
];

export async function generateStaticParams() {
  return TOP_50_COUNTRIES.map((iso3) => ({ iso3 }));
}

interface EconomyData {
  year?: number;
  gdp_usd?: number | null;
  gdp_growth_pct?: number | null;
  gdp_per_capita_usd?: number | null;
}

interface MilitaryData {
  year?: number;
  usd?: number | null;
  pct_gdp?: number | null;
}

type TradePartner = string | {
  country: string;
  usd?: number | null;
};

interface TradeData {
  year?: number;
  imports_usd?: number | null;
  exports_usd?: number | null;
  top_partners?: TradePartner[];
}

interface SanctionsData {
  count?: number;
  top_entities?: string[];
  last_checked?: string;
}

interface OrganizationRow {
  id: number;
  org_name: string;
  member_since: number | null;
}

interface SourceRow {
  field_name: string;
  source_name: string;
  source_url: string;
  fetched_at: string;
}

interface HistoricalEventRow {
  id?: number;
  year: number;
  event_title: string;
  description?: string | null;
}

interface CountryProfileData {
  overview?: string | null;
  capital?: string | null;
  geography?: string | null;
  head_of_state?: string | null;
  head_of_government?: string | null;
  political_system?: string | null;
  political_parties?: string | null;
  elections?: string | null;
  economy_gdp?: EconomyData | string | null;
  military_expenditure?: MilitaryData | string | null;
  imports_exports?: TradeData | string | null;
  international_relations?: string | null;
  sanctions?: SanctionsData | string | null;
  last_synced_at?: string | null;
}

interface CountryApiResponse {
  code: string;
  code_alpha2?: string;
  name_en: string;
  name_local?: string;
  region?: string;
  subregion?: string;
  flag_url?: string;
  profile?: CountryProfileData | null;
  sources?: SourceRow[];
  organizations?: OrganizationRow[];
  events?: HistoricalEventRow[];
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

function parseJsonField<T>(val: T | string | null | undefined): T | null {
  if (!val) return null;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return null;
    }
  }
  return val;
}

function formatUsd(val?: number | null): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—';
  if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
  if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
  return `$${val.toLocaleString()}`;
}

function SupplementedPill() {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
      Data to be supplemented
    </span>
  );
}

async function fetchCountry(code: string): Promise<CountryApiResponse | null> {
  const res = await fetch(`${API_BASE}/api/countries/${code}`, {
    next: { revalidate: 86400 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load country profile for ${code}`);
  return res.json();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ iso3: string }>;
}): Promise<Metadata> {
  const { iso3 } = await params;
  const code = String(iso3 || '').toUpperCase();
  const data = await fetchCountry(code).catch(() => null);
  if (!data) {
    return { title: `${code} | NewsFree365` };
  }
  const snippet = data.profile?.overview
    ? data.profile.overview.slice(0, 155)
    : `Geopolitical profile, economy, military, trade, sanctions, and memberships for ${data.name_en}.`;

  return {
    title: `${data.name_en} (${data.code}) — Geopolitical Profile | NewsFree365`,
    description: snippet,
  };
}

async function CountryNewsSection({ countryName }: { countryName: string }) {
  let articles: Array<{ id: number; title: string; slug: string; published_at?: string }> = [];
  try {
    const res = await fetch(
      `${API_BASE}/api/posts?search=${encodeURIComponent(countryName)}&limit=5`,
      { next: { revalidate: 3600 } }
    );
    if (res.ok) {
      const json = await res.json();
      articles = Array.isArray(json?.posts) ? json.posts : [];
    }
  } catch {
    // Non-fatal streaming section
  }

  return (
    <section className="rounded-lg border p-6 space-y-3">
      <h2 className="text-xl font-semibold">Latest News</h2>
      {articles.length === 0 ? (
        <SupplementedPill />
      ) : (
        <ul className="divide-y text-sm">
          {articles.map((a) => (
            <li key={a.id} className="py-2">
              <a href={`/news/${a.slug}`} className="font-medium text-blue-700 hover:underline">
                {a.title}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

async function CountryRelationshipsSection({ code }: { code: string }) {
  let pairs: Array<{ country_a: string; country_b: string; status?: string }> = [];
  try {
    const res = await fetch(`${API_BASE}/api/relationships?q=${encodeURIComponent(code)}&limit=4`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const json = await res.json();
      pairs = Array.isArray(json?.relationships) ? json.relationships : [];
    }
  } catch {
    // Non-fatal streaming section
  }

  return (
    <section className="rounded-lg border p-6 space-y-3">
      <h2 className="text-xl font-semibold">Key Relationships</h2>
      {pairs.length === 0 ? (
        <SupplementedPill />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {pairs.map((p) => {
            const slug = `${p.country_a}-${p.country_b}`;
            return (
              <a
                key={slug}
                href={`/relationship/${slug}`}
                className="flex items-center justify-between rounded border p-3 text-sm hover:bg-gray-50"
              >
                <span className="font-medium">
                  {p.country_a} – {p.country_b}
                  {p.status && <span className="ml-2 text-xs text-gray-500 capitalize">({p.status})</span>}
                </span>
                <span className="text-blue-600 text-xs font-medium">View full relationship →</span>
              </a>
            );
          })}
        </div>
      )}
      <DataSourceLabel source="NewsFree365 Relationships Registry" />
    </section>
  );
}

async function CountryHistorySection({ code }: { code: string }) {
  let events: Array<{ id?: number; year: number; event_title: string; description?: string }> = [];
  try {
    const res = await fetch(`${API_BASE}/api/countries/${code}/history`, {
      next: { revalidate: 86400 },
    });
    if (res.ok) {
      const json = await res.json();
      events = Array.isArray(json?.events) ? json.events : [];
    }
  } catch {
    // Non-fatal streaming section
  }

  return (
    <section className="rounded-lg border p-6 space-y-3">
      <h2 className="text-xl font-semibold">Historical Developments</h2>
      {events.length === 0 ? (
        <SupplementedPill />
      ) : (
        <ul className="space-y-2 text-sm">
          {events.slice(0, 8).map((ev, idx) => (
            <li key={ev.id ?? idx} className="flex gap-3">
              <span className="font-semibold text-gray-700 shrink-0">{ev.year}</span>
              <span>{ev.event_title}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function CountryProfilePage({
  params,
}: {
  params: Promise<{ iso3: string }>;
}) {
  const { iso3 } = await params;
  const code = String(iso3 || '').toUpperCase();
  const data = await fetchCountry(code);
  if (!data) notFound();

  const profile = data.profile ?? {};
  const sources = data.sources ?? [];
  const organizations = data.organizations ?? [];
  const events = data.events ?? [];

  const economy = parseJsonField<EconomyData>(profile.economy_gdp);
  const military = parseJsonField<MilitaryData>(profile.military_expenditure);
  const trade = parseJsonField<TradeData>(profile.imports_exports);
  const sanctions = parseJsonField<SanctionsData>(profile.sanctions);

  const sourceByField = new Map(sources.map((s) => [s.field_name, s]));
  const econSource = sourceByField.get('economy_gdp');
  const milSource = sourceByField.get('military_expenditure');
  const tradeSource = sourceByField.get('imports_exports');
  const sanctionsSource = sourceByField.get('sanctions');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Country',
    name: data.name_en,
    alternateName: data.name_local || data.code,
    description: profile.overview || `Geopolitical profile for ${data.name_en}`,
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="flex flex-wrap items-center gap-4 border-b pb-6">
        {data.flag_url && (
          <img
            src={data.flag_url}
            alt={`${data.name_en} flag`}
            className="h-12 w-18 rounded border object-cover"
          />
        )}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {data.name_en} <span className="text-gray-400 text-xl">({data.code})</span>
          </h1>
          <p className="text-sm text-gray-600">
            {[data.region, data.subregion, profile.capital ? `Capital: ${profile.capital}` : null]
              .filter(Boolean)
              .join(' • ')}
          </p>
        </div>
      </header>

      {/* Overview & Geography */}
      {(profile.overview || profile.geography) && (
        <section className="rounded-lg border p-6 space-y-4">
          <h2 className="text-xl font-semibold">Overview &amp; Geography</h2>
          {profile.overview && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">
              {profile.overview}
            </p>
          )}
          {profile.geography && (
            <div className="rounded bg-gray-50 p-4 text-sm text-gray-700">
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Geography
              </div>
              <p>{profile.geography}</p>
            </div>
          )}
        </section>
      )}

      {/* Leadership & Governance */}
      {(profile.head_of_state ||
        profile.head_of_government ||
        profile.political_system ||
        profile.political_parties ||
        profile.elections) && (
        <section className="rounded-lg border p-6 space-y-4">
          <h2 className="text-xl font-semibold">Leadership &amp; Governance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.head_of_state && (
              <div className="rounded bg-gray-50 p-4">
                <div className="text-xs text-gray-500">Head of State</div>
                <div className="text-base font-semibold">{profile.head_of_state}</div>
              </div>
            )}
            {profile.head_of_government && (
              <div className="rounded bg-gray-50 p-4">
                <div className="text-xs text-gray-500">Head of Government</div>
                <div className="text-base font-semibold">{profile.head_of_government}</div>
              </div>
            )}
            {profile.political_system && (
              <div className="rounded bg-gray-50 p-4">
                <div className="text-xs text-gray-500">Political System</div>
                <div className="text-sm font-medium">{profile.political_system}</div>
              </div>
            )}
            {profile.elections && (
              <div className="rounded bg-gray-50 p-4">
                <div className="text-xs text-gray-500">Elections</div>
                <div className="text-sm font-medium">{profile.elections}</div>
              </div>
            )}
          </div>
          {profile.political_parties && (
            <div className="rounded bg-gray-50 p-4 text-sm">
              <div className="text-xs text-gray-500 mb-1">Major Political Parties</div>
              <div className="font-medium text-gray-800">{profile.political_parties}</div>
            </div>
          )}
        </section>
      )}

      {/* Economy */}
      <section className="rounded-lg border p-6 space-y-4">
        <h2 className="text-xl font-semibold">Economy</h2>
        {!economy ? (
          <SupplementedPill />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded bg-gray-50 p-4">
              <div className="text-xs text-gray-500">GDP ({economy.year ?? '—'})</div>
              <div className="text-lg font-semibold">{formatUsd(economy.gdp_usd)}</div>
            </div>
            <div className="rounded bg-gray-50 p-4">
              <div className="text-xs text-gray-500">GDP Growth</div>
              <div className="text-lg font-semibold">
                {economy.gdp_growth_pct !== null && economy.gdp_growth_pct !== undefined
                  ? `${economy.gdp_growth_pct.toFixed(2)}%`
                  : '—'}
              </div>
            </div>
            <div className="rounded bg-gray-50 p-4">
              <div className="text-xs text-gray-500">GDP per Capita</div>
              <div className="text-lg font-semibold">{formatUsd(economy.gdp_per_capita_usd)}</div>
            </div>
          </div>
        )}
        <DataSourceLabel
          source={econSource?.source_name || 'World Bank'}
          url={econSource?.source_url}
          fetchedAt={econSource?.fetched_at || profile.last_synced_at}
        />
      </section>

      {/* Military */}
      <section className="rounded-lg border p-6 space-y-4">
        <h2 className="text-xl font-semibold">Military Expenditure</h2>
        {!military ? (
          <SupplementedPill />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded bg-gray-50 p-4">
              <div className="text-xs text-gray-500">Spending ({military.year ?? '—'})</div>
              <div className="text-lg font-semibold">{formatUsd(military.usd)}</div>
            </div>
            <div className="rounded bg-gray-50 p-4">
              <div className="text-xs text-gray-500">% of GDP</div>
              <div className="text-lg font-semibold">
                {military.pct_gdp !== null && military.pct_gdp !== undefined
                  ? `${military.pct_gdp.toFixed(2)}%`
                  : '—'}
              </div>
            </div>
          </div>
        )}
        <DataSourceLabel
          source={milSource?.source_name || 'SIPRI / World Bank'}
          url={milSource?.source_url}
          fetchedAt={milSource?.fetched_at || profile.last_synced_at}
        />
      </section>

      {/* Trade */}
      <section className="rounded-lg border p-6 space-y-4">
        <h2 className="text-xl font-semibold">Trade</h2>
        {!trade ? (
          <SupplementedPill />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded bg-gray-50 p-4">
                <div className="text-xs text-gray-500">Year</div>
                <div className="text-lg font-semibold">{trade.year ?? '—'}</div>
              </div>
              <div className="rounded bg-gray-50 p-4">
                <div className="text-xs text-gray-500">Exports (USD)</div>
                <div className="text-lg font-semibold">{formatUsd(trade.exports_usd)}</div>
              </div>
              <div className="rounded bg-gray-50 p-4">
                <div className="text-xs text-gray-500">Imports (USD)</div>
                <div className="text-lg font-semibold">{formatUsd(trade.imports_usd)}</div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-gray-500">
                  <tr>
                    <th className="py-2 pr-4">Top 5 Trade Partners</th>
                    <th className="py-2 text-right">Trade Volume (USD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {!trade.top_partners?.length ? (
                    <tr>
                      <td colSpan={2} className="py-3">
                        <SupplementedPill />
                      </td>
                    </tr>
                  ) : (
                    trade.top_partners.slice(0, 5).map((partner, idx) => {
                      const partnerName = typeof partner === 'string' ? partner : partner.country;
                      const partnerUsd = typeof partner === 'string' ? null : partner.usd;
                      return (
                        <tr key={`${partnerName}-${idx}`}>
                          <td className="py-2 pr-4 font-medium">{partnerName}</td>
                          <td className="py-2 text-right">{formatUsd(partnerUsd)}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
        <DataSourceLabel
          source={tradeSource?.source_name || 'UN Comtrade'}
          url={tradeSource?.source_url}
          fetchedAt={tradeSource?.fetched_at || profile.last_synced_at}
        />
      </section>

      {/* International Relations */}
      {profile.international_relations && (
        <section className="rounded-lg border p-6 space-y-3">
          <h2 className="text-xl font-semibold">International Relations</h2>
          <p className="text-sm leading-relaxed text-gray-700">{profile.international_relations}</p>
        </section>
      )}

      {/* Sanctions */}
      <section className="rounded-lg border p-6 space-y-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold">Sanctions</h2>
          <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800">
            Sanctioned entities: {sanctions?.count ?? 0}
          </span>
        </div>
        {!sanctions?.top_entities?.length ? (
          <SupplementedPill />
        ) : (
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {sanctions.top_entities.slice(0, 5).map((name, idx) => (
              <li key={`${name}-${idx}`}>{name}</li>
            ))}
          </ul>
        )}
        <DataSourceLabel
          source={sanctionsSource?.source_name || 'OpenSanctions'}
          url={sanctionsSource?.source_url}
          fetchedAt={sanctions?.last_checked || sanctionsSource?.fetched_at}
        />
      </section>

      {/* Memberships */}
      <section className="rounded-lg border p-6 space-y-4">
        <h2 className="text-xl font-semibold">International Memberships</h2>
        {organizations.length === 0 ? (
          <SupplementedPill />
        ) : (
          <div className="flex flex-wrap gap-2">
            {organizations.map((org) => (
              <span
                key={org.id}
                className="inline-flex items-center gap-1.5 rounded-full border bg-gray-50 px-3 py-1 text-sm font-medium text-gray-800"
              >
                <span>{org.org_name}</span>
                {org.member_since && (
                  <span className="text-xs text-gray-500">since {org.member_since}</span>
                )}
              </span>
            ))}
          </div>
        )}
        <DataSourceLabel
          source="Country Organizations Registry"
          fetchedAt={profile.last_synced_at}
        />
      </section>

      {/* Historical Developments */}
      {events.length > 0 ? (
        <section className="rounded-lg border p-6 space-y-4">
          <h2 className="text-xl font-semibold">Historical Developments</h2>
          <ul className="space-y-3 text-sm">
            {events.map((ev, idx) => (
              <li key={ev.id ?? idx} className="flex gap-3 border-b pb-2 last:border-b-0 last:pb-0">
                <span className="font-semibold text-gray-700 shrink-0 w-16">
                  {ev.year < 0 ? `${Math.abs(ev.year)} BCE` : ev.year}
                </span>
                <div>
                  <div className="font-medium text-gray-900">{ev.event_title}</div>
                  {ev.description && <p className="text-gray-600 mt-0.5">{ev.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <Suspense fallback={<div className="rounded-lg border p-6 text-sm text-gray-400">Loading historical developments...</div>}>
          <CountryHistorySection code={data.code} />
        </Suspense>
      )}

      {/* Streaming News + Key Relationships */}
      <Suspense fallback={<div className="rounded-lg border p-6 text-sm text-gray-400">Loading latest news...</div>}>
        <CountryNewsSection countryName={data.name_en} />
      </Suspense>

      <Suspense fallback={<div className="rounded-lg border p-6 text-sm text-gray-400">Loading key relationships...</div>}>
        <CountryRelationshipsSection code={data.code} />
      </Suspense>
    </main>
  );
}
