'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Calendar,
  ExternalLink,
  Globe,
  Newspaper,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

type SectionKey = 'profile' | 'relationships' | 'security' | 'summits' | 'news';

interface SectionState<T> {
  loading: boolean;
  error: string | null;
  data: T | null;
}

interface CountryPanelCache {
  profile?: any;
  relationships?: any[];
  security?: any[];
  summits?: any[];
  news?: any[];
}

const sessionCache = new Map<string, CountryPanelCache>();

function completenessColor(n: number): 'red' | 'amber' | 'green' {
  if (n >= 80) return 'green';
  if (n >= 40) return 'amber';
  return 'red';
}

function completenessBadgeClass(n: number): string {
  const c = completenessColor(n);
  if (c === 'green') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (c === 'amber') return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-red-50 text-red-700 border-red-200';
}

function canonicalPair(a: string, b: string): string {
  const A = String(a || '').toUpperCase();
  const B = String(b || '').toUpperCase();
  return A < B ? `${A}-${B}` : `${B}-${A}`;
}

function formatCurrencyCompact(val: unknown): string {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return 'N/A';
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
  return `$${num.toLocaleString()}`;
}

function parseJsonField(val: unknown): any {
  if (!val) return null;
  if (typeof val === 'object') return val;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return null;
    }
  }
  return null;
}

function SectionSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-2 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-4 rounded bg-slate-100" style={{ width: `${85 - i * 12}%` }} />
      ))}
    </div>
  );
}

function SectionError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
      <span className="flex items-center gap-1.5">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        {message}
      </span>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1 rounded border border-red-300 bg-white px-2 py-0.5 text-[11px] font-medium text-red-700 hover:bg-red-100"
      >
        <RefreshCw className="h-3 w-3" />
        Retry
      </button>
    </div>
  );
}

interface CountrySidePanelProps {
  code: string | null;
  indicator: string;
  baseCountry?: {
    code: string;
    name: string;
    flag_url?: string | null;
    region?: string | null;
  } | null;
  onClose: () => void;
}

export function CountrySidePanel({ code, indicator, baseCountry, onClose }: CountrySidePanelProps) {
  const [profile, setProfile] = useState<SectionState<any>>({ loading: false, error: null, data: null });
  const [relationships, setRelationships] = useState<SectionState<any[]>>({ loading: false, error: null, data: null });
  const [security, setSecurity] = useState<SectionState<any[]>>({ loading: false, error: null, data: null });
  const [summits, setSummits] = useState<SectionState<any[]>>({ loading: false, error: null, data: null });
  const [news, setNews] = useState<SectionState<any[]>>({ loading: false, error: null, data: null });

  const indicatorQuery = `indicator=${encodeURIComponent(indicator)}`;

  const fetchSummary = useCallback(async (targetCode: string) => {
    const upper = targetCode.toUpperCase();
    const cached = sessionCache.get(upper);
    if (cached?.profile) {
      setProfile({ loading: false, error: null, data: cached.profile });
      setRelationships({ loading: false, error: null, data: cached.relationships || [] });
      setSecurity({ loading: false, error: null, data: cached.security || [] });
      setSummits({ loading: false, error: null, data: cached.summits || [] });
      setNews({ loading: false, error: null, data: cached.news || [] });
      return;
    }

    setProfile({ loading: true, error: null, data: null });
    setRelationships({ loading: true, error: null, data: null });
    setSecurity({ loading: true, error: null, data: null });
    setSummits({ loading: true, error: null, data: null });
    setNews({ loading: true, error: null, data: null });

    try {
      const res = await fetch(`/api/map/country/${encodeURIComponent(upper)}/summary`);
      if (!res.ok) throw new Error(`Summary HTTP ${res.status}`);
      const json = await res.json();
      const d = json?.data || {};
      const profileData = {
        ...(d.country || {}),
        ...(d.profile || {}),
        economy_gdp: d.economy || null,
        military_expenditure: d.military || null,
        imports_exports: d.trade || null,
        data_completeness: d.completeness?.score ?? d.profile?.completeness_score ?? 0,
      };
      const rels = Array.isArray(d.relationships) ? d.relationships.slice(0, 3) : [];
      const secs = Array.isArray(d.security) ? d.security.slice(0, 3) : [];
      const sums = Array.isArray(d.summits) ? d.summits.slice(0, 2) : [];
      const nws = Array.isArray(d.news) ? d.news.slice(0, 3) : [];

      sessionCache.set(upper, {
        profile: profileData,
        relationships: rels,
        security: secs,
        summits: sums,
        news: nws,
      });

      setProfile({ loading: false, error: null, data: profileData });
      setRelationships({ loading: false, error: null, data: rels });
      setSecurity({ loading: false, error: null, data: secs });
      setSummits({ loading: false, error: null, data: sums });
      setNews({ loading: false, error: null, data: nws });
    } catch (err: any) {
      const msg = err?.message || 'Failed to load country summary';
      setProfile({ loading: false, error: msg, data: null });
      setRelationships({ loading: false, error: msg, data: null });
      setSecurity({ loading: false, error: msg, data: null });
      setSummits({ loading: false, error: msg, data: null });
      setNews({ loading: false, error: msg, data: null });
    }
  }, []);

  const fetchSection = useCallback(
    async (targetCode: string, _key: SectionKey) => {
      await fetchSummary(targetCode);
    },
    [fetchSummary]
  );

  useEffect(() => {
    if (!code) return;
    fetchSummary(code);
  }, [code, fetchSummary]);

  const p = profile.data;
  const displayName = p?.name_en || p?.name || baseCountry?.name || code || '';
  const displayFlag = p?.flag_url || p?.flag_path || baseCountry?.flag_url;
  const displayRegion = p?.region || baseCountry?.region || 'Global';
  const completenessScore = Number(p?.data_completeness ?? p?.completeness ?? 0);

  const gdpObj = parseJsonField(p?.economy_gdp);
  const milObj = parseJsonField(p?.military_expenditure);
  const tradeObj = parseJsonField(p?.imports_exports);
  const tradePartners: string[] = Array.isArray(tradeObj?.top_partners)
    ? tradeObj.top_partners.slice(0, 3)
    : Array.isArray(tradeObj?.partners)
    ? tradeObj.partners.slice(0, 3)
    : [];

  return (
    <Sheet open={Boolean(code)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent onClose={onClose}>
        {code && (
          <>
            {/* a) Header */}
            <SheetHeader className="pr-10">
              <div className="flex items-center gap-3">
                {displayFlag ? (
                  <img
                    src={displayFlag}
                    alt={displayName}
                    className="h-7 w-10 rounded border border-slate-200 object-cover shrink-0"
                  />
                ) : (
                  <div className="h-7 w-10 rounded border border-slate-200 bg-slate-100 shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <SheetTitle className="truncate">{displayName}</SheetTitle>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {code}
                    </span>
                    {p && (
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${completenessBadgeClass(
                          completenessScore
                        )}`}
                      >
                        {completenessScore}% complete
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{displayRegion}</p>
                </div>
              </div>
              <p className="mt-1.5 text-[10px] text-slate-400">Source: Country Registry & Completeness Index</p>
            </SheetHeader>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* b) Quick facts */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <Globe className="h-3.5 w-3.5 text-teal-600" />
                    Quick Facts
                  </h3>
                  <span className="text-[10px] text-slate-400">Source: Country Profile</span>
                </div>
                {profile.loading ? (
                  <SectionSkeleton rows={3} />
                ) : profile.error ? (
                  <SectionError message={profile.error} onRetry={() => fetchSection(code, 'profile')} />
                ) : (
                  <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs">
                    <div>
                      <span className="text-slate-400 block">Capital</span>
                      <span className="font-medium text-slate-800">{p?.capital || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Political System</span>
                      <span className="font-medium text-slate-800">{p?.political_system || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Head of State</span>
                      <span className="font-medium text-slate-800">{p?.head_of_state || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Head of Government</span>
                      <span className="font-medium text-slate-800">{p?.head_of_government || 'N/A'}</span>
                    </div>
                  </div>
                )}
              </section>

              {/* c) Economy snapshot */}
              <section className="space-y-2 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <TrendingUp className="h-3.5 w-3.5 text-blue-600" />
                    Economy Snapshot
                  </h3>
                  <span className="text-[10px] text-slate-400">Source: Macro & Trade Data</span>
                </div>
                {profile.loading ? (
                  <SectionSkeleton rows={2} />
                ) : profile.error ? (
                  <SectionError message={profile.error} onRetry={() => fetchSection(code, 'profile')} />
                ) : (
                  <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-slate-400 block">GDP (Latest)</span>
                        <span className="font-semibold text-slate-800">
                          {formatCurrencyCompact(gdpObj?.gdp_usd ?? gdpObj?.value)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Military Expenditure</span>
                        <span className="font-semibold text-slate-800">
                          {formatCurrencyCompact(milObj?.usd ?? milObj?.value)}
                        </span>
                      </div>
                    </div>
                    {tradePartners.length > 0 && (
                      <div>
                        <span className="text-slate-400 block mb-1">Top Trade Partners</span>
                        <div className="flex flex-wrap gap-1">
                          {tradePartners.map((partner) => (
                            <span
                              key={partner}
                              className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[11px] text-slate-700"
                            >
                              {partner}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* d) Key relationships */}
              <section className="space-y-2 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <Users className="h-3.5 w-3.5 text-indigo-600" />
                    Key Relationships
                  </h3>
                  <span className="text-[10px] text-slate-400">Source: Bilateral Matrix</span>
                </div>
                {relationships.loading ? (
                  <SectionSkeleton rows={3} />
                ) : relationships.error ? (
                  <SectionError message={relationships.error} onRetry={() => fetchSection(code, 'relationships')} />
                ) : !relationships.data || relationships.data.length === 0 ? (
                  <p className="text-xs text-slate-400">No tracked relationships.</p>
                ) : (
                  <div className="space-y-1.5">
                    {relationships.data.map((r: any) => {
                      const other =
                        r.other ||
                        r.other_country ||
                        (r.country_a === code ? r.country_b : r.country_a) ||
                        '';
                      const pair = r.pair || canonicalPair(r.country_a, r.country_b);
                      return (
                        <Link
                          key={r.id || pair}
                          href={`/relationship/${pair}?${indicatorQuery}`}
                          className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs hover:border-slate-300 hover:bg-slate-100 transition-colors"
                        >
                          <span className="font-semibold text-slate-800">{other}</span>
                          <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[11px] capitalize text-slate-700">
                            {String(r.status || 'neutral').replace('_', ' ')}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* e) Recent security events */}
              <section className="space-y-2 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <ShieldAlert className="h-3.5 w-3.5 text-red-600" />
                    Recent Security Events
                  </h3>
                  <Link
                    href={`/security?country=${code}&${indicatorQuery}`}
                    className="text-[11px] font-medium text-blue-600 hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <p className="text-[10px] text-slate-400 -mt-1">Source: Security & Conflict Tracker</p>
                {security.loading ? (
                  <SectionSkeleton rows={2} />
                ) : security.error ? (
                  <SectionError message={security.error} onRetry={() => fetchSection(code, 'security')} />
                ) : !security.data || security.data.length === 0 ? (
                  <p className="text-xs text-slate-400">No recent security events.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {security.data.map((ev: any, idx: number) => (
                      <li key={ev.id || idx} className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-medium text-slate-700">{ev.event_type || 'Incident'}</span>
                          <span>{ev.event_date ? String(ev.event_date).slice(0, 10) : ''}</span>
                        </div>
                        {ev.description && (
                          <p className="mt-1 line-clamp-2 text-slate-600">{ev.description}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* f) Upcoming summits */}
              <section className="space-y-2 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-amber-600" />
                    Upcoming Summits
                  </h3>
                  <Link
                    href={`/summits?${indicatorQuery}`}
                    className="text-[11px] font-medium text-blue-600 hover:underline"
                  >
                    All summits
                  </Link>
                </div>
                <p className="text-[10px] text-slate-400 -mt-1">Source: Diplomatic Summits Calendar</p>
                {summits.loading ? (
                  <SectionSkeleton rows={2} />
                ) : summits.error ? (
                  <SectionError message={summits.error} onRetry={() => fetchSection(code, 'summits')} />
                ) : !summits.data || summits.data.length === 0 ? (
                  <p className="text-xs text-slate-400">No upcoming summits tracked.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {summits.data.map((s: any, idx: number) => (
                      <li key={s.id || idx} className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs">
                        <div className="font-medium text-slate-800">{s.name || s.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {s.start_date ? String(s.start_date).slice(0, 10) : 'TBD'}
                          {s.location ? ` · ${s.location}` : ''}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* g) Latest news */}
              <section className="space-y-2 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <Newspaper className="h-3.5 w-3.5 text-slate-600" />
                    Latest News
                  </h3>
                  <span className="text-[10px] text-slate-400">Source: /api/countries/{code}/news</span>
                </div>
                {news.loading ? (
                  <SectionSkeleton rows={3} />
                ) : news.error ? (
                  <SectionError message={news.error} onRetry={() => fetchSection(code, 'news')} />
                ) : !news.data || news.data.length === 0 ? (
                  <p className="text-xs text-slate-400">No recent headlines.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {news.data.map((item: any, idx: number) => (
                      <li key={item.id || item.slug || idx}>
                        <Link
                          href={item.slug ? `/news/${item.slug}` : item.original_url || `/country/${code}?${indicatorQuery}`}
                          className="block rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs hover:bg-slate-100 transition-colors"
                        >
                          <div className="font-medium text-slate-800 line-clamp-2">{item.title}</div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* h) Action buttons */}
            <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 flex items-center gap-2">
              <Link
                href={`/country/${code}?${indicatorQuery}`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
              >
                View full profile
                <ExternalLink className="h-3 w-3" />
              </Link>
              <Link
                href={`/relationships?country=${code}&${indicatorQuery}`}
                className="flex-1 inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                View relationships
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
