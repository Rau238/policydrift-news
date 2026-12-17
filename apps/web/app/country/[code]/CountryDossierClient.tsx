'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { SectionView } from '@/components/country/SectionView';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  Database,
  DollarSign,
  ExternalLink,
  Fingerprint,
  Globe,
  Handshake,
  Landmark,
  Layers,
  Link2,
  MapPin,
  Newspaper,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
  Bookmark,
} from 'lucide-react';
import { CountryFlag } from '../../../../../packages/ui/src/components/CountryFlag';

const RISK_TIER_STYLES: Record<string, string> = {
  critical: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  high: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
  medium: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  low: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
};

function RiskOutlookTopPanel({ countryCode }: { countryCode: string }) {
  const [entry, setEntry] = React.useState<{ payload?: Record<string, any> } | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';
    fetch(`${base}/api/countries/${encodeURIComponent(countryCode)}/sections/risk_outlook`)
      .then((res) => (res.ok ? res.json() : { entries: [] }))
      .then((data) => {
        if (!cancelled) {
          const list = Array.isArray(data?.entries) ? data.entries : [];
          setEntry(list[0] || null);
        }
      })
      .catch(() => { })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [countryCode]);

  if (loading || !entry?.payload) return null;
  const p = entry.payload;
  const tier = String(p.overall_risk_tier || '').toLowerCase();
  const tierClass = RISK_TIER_STYLES[tier] || 'border-slate-600 bg-slate-800/60 text-slate-300';

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-white">Risk &amp; Outlook</h2>
          {tier && (
            <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold uppercase tracking-wide ${tierClass}`}>
              {tier} risk
            </span>
          )}
        </div>
        {p.assessment_date && (
          <span className="text-xs text-slate-400">
            Assessed: <span className="font-mono text-slate-200">{String(p.assessment_date).slice(0, 10)}</span>
          </span>
        )}
      </div>

      <div className="mt-4 space-y-2">
        {[
          { key: 'scenario_base_case', label: 'Base Case Scenario' },
          { key: 'scenario_bull_case', label: 'Bull Case Scenario' },
          { key: 'scenario_bear_case', label: 'Bear Case Scenario' },
        ].map(({ key, label }) =>
          p[key] ? (
            <details key={key} className="group rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2.5">
              <summary className="cursor-pointer select-none text-sm font-semibold text-slate-200 hover:text-white">
                {label}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{String(p[key])}</p>
            </details>
          ) : null
        )}
      </div>
    </section>
  );
}

export interface CountrySummaryPayload {
  profile?: {
    name_en?: string | null;
    name_local?: string | null;
    region?: string | null;
    flag_url?: string | null;
    head_of_state?: string | null;
    capital?: string | null;
    political_system?: string | null;
    completeness_score?: number | null;
  } | null;
  country?: {
    code?: string;
    name_en?: string | null;
    name_local?: string | null;
    region?: string | null;
    subregion?: string | null;
    flag_url?: string | null;
    capital?: string | null;
    head_of_state?: string | null;
    head_of_government?: string | null;
    political_system?: string | null;
  } | null;
  completeness?: {
    score?: number;
    filledCount?: number;
    total?: number;
  } | null;
  economy?: {
    gdp_usd?: number | null;
    gdp_growth_pct?: number | null;
    gdp_per_capita_usd?: number | null;
    military_usd?: number | null;
    year?: number | string | null;
  } | null;
  relationships?: Array<{
    pair?: string;
    other?: string;
    other_country?: string;
    status?: string;
    trade_usd?: number | null;
  }>;
  security?: Array<{
    event_date?: string;
    event_type?: string | null;
    description?: string | null;
  }>;
  summits?: Array<{
    name?: string;
    start_date?: string;
    location?: string | null;
  }>;
  news?: Array<{
    title?: string;
    published_at?: string;
    url?: string;
    source?: string;
  }>;
}

function formatCompactUsd(val: unknown): string {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return 'Under Review';
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
  return `$${num.toLocaleString()}`;
}

export function getContextualSummary(
  section: 'economy' | 'diplomacy' | 'geography' | 'overview',
  data: Record<string, any>
): string {
  if (section === 'economy') {
    const gdp = Number(data?.gdp_usd || 0);
    if (gdp >= 1e12) {
      return `A global economic heavyweight, driven by ${data?.top_sector || 'diversified services, industry, and international trade'}.`;
    }
    return 'An emerging economy navigating unique regional challenges.';
  }
  if (section === 'diplomacy') {
    const status = String(data?.status || '').toLowerCase();
    if (status === 'allied') {
      return 'A steadfast ally, sharing deep strategic and defense interests.';
    }
    if (status === 'hostile' || status === 'at_war') {
      return 'A relationship defined by active competition and political friction.';
    }
    return 'A bilateral relationship shaped by regional diplomacy and trade.';
  }
  if (section === 'geography') {
    const region = data?.region || 'its region';
    const subregion = data?.subregion || region;
    return `Strategically located in ${region}, serving as a bridge between ${subregion} and global markets.`;
  }
  const name = data?.name || 'This nation';
  const region = data?.region || 'the global';
  const subregion = data?.subregion || region;
  return `${name} is a nation located in ${region}. It plays a key role in regional ${subregion} dynamics.`;
}

function statusPillClass(status?: string): string {
  const s = String(status || '').toLowerCase();
  if (s === 'allied' || s === 'friendly') {
    return 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300';
  }
  if (s === 'tense' || s === 'neutral') {
    return 'border-amber-500/30 bg-amber-500/15 text-amber-300';
  }
  if (s === 'hostile' || s === 'at_war') {
    return 'border-rose-500/30 bg-rose-500/15 text-rose-300';
  }
  return 'border-white/15 bg-white/10 text-slate-300';
}

export default function CountryDossierClient({
  code,
  summary,
}: {
  code: string;
  summary: CountrySummaryPayload;
}) {
  const [following, setFollowing] = useState(false);

  const profile: any = summary.profile || summary.country || {};
  const nameEn = profile.name_en || code;
  const nameLocal = profile.name_local || null;
  const region = profile.region || null;
  const subregion = summary.country?.subregion || null;
  const capital = profile.capital || null;
  const headOfState = profile.head_of_state || null;
  const politicalSystem = profile.political_system || null;

  const score = Math.max(
    0,
    Math.min(100, Number(summary.completeness?.score ?? summary.profile?.completeness_score ?? 0))
  );
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const gdpUsd = summary.economy?.gdp_usd;
  const gdpGrowth = summary.economy?.gdp_growth_pct;
  const gdpPerCapita = summary.economy?.gdp_per_capita_usd;
  const militaryUsd = summary.economy?.military_usd;

  const relationships = Array.isArray(summary.relationships) ? summary.relationships.slice(0, 3) : [];
  const security = Array.isArray(summary.security) ? summary.security.slice(0, 10) : [];

  const [freshnessDays, setFreshnessDays] = useState<number | null>(null);
  const [activeAlerts, setActiveAlerts] = useState<Array<any>>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Array<any>>([]);
  const [dossierSections, setDossierSections] = useState<Record<string, any[]>>({});

  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';
    let cancelled = false;
    fetch(`${apiBase}/api/countries/${encodeURIComponent(code)}/dossier`)
      .then((r) => (r.ok ? r.json() : null))
      .then((dossier) => {
        if (cancelled || !dossier) return;
        if (typeof dossier.days_ago === 'number') setFreshnessDays(dossier.days_ago);
        const sections = dossier.sections || {};
        setDossierSections(sections);

        const now = Date.now();
        const alerts = (Array.isArray(sections.alerts) ? sections.alerts : [])
          .map((e: any) => e.payload || {})
          .filter((a: any) => a.status === 'active' && (!a.auto_expire_at || new Date(a.auto_expire_at).getTime() > now));
        setActiveAlerts(alerts);

        const in90Days = now + 90 * 86400000;
        const events = (Array.isArray(sections.calendar) ? sections.calendar : [])
          .map((e: any) => e.payload || {})
          .filter((ev: any) => {
            const t = new Date(ev.start_date).getTime();
            return !Number.isNaN(t) && t >= now - 86400000 && t <= in90Days;
          })
          .sort((a: any, b: any) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime());
        setUpcomingEvents(events);
      })
      .catch(() => { });
    return () => {
      cancelled = true;
    };
  }, [code]);
  const summits = Array.isArray(summary.summits) ? summary.summits.slice(0, 2) : [];
  const news = Array.isArray(summary.news) ? summary.news.slice(0, 5) : [];

  const quickStats = [
    {
      label: 'Capital',
      value: capital,
      icon: Building2,
      iconClass: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    },
    {
      label: 'Head of State',
      value: headOfState,
      icon: UserCheck,
      iconClass: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    },
    {
      label: 'Political System',
      value: politicalSystem,
      icon: Landmark,
      iconClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    },
    {
      label: 'GDP (Per Capita)',
      value: gdpPerCapita ? formatCompactUsd(gdpPerCapita) : null,
      icon: DollarSign,
      iconClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0f172a] bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.12),transparent_60%)] text-slate-100">
      <main className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* A) HERO SECTION */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md shadow-2xl sm:p-8"
        >
          <div className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-sky-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-5">
              <div className="relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-slate-900/80 shadow-2xl">
                <CountryFlag iso={code} size={64} />
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-sky-300">
                  <span>{code}</span>
                  {(region || subregion) && (
                    <>
                      <span className="text-slate-500">•</span>
                      <span>{[region, subregion].filter(Boolean).join(' / ')}</span>
                    </>
                  )}
                </div>
                <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl">
                  {nameEn}
                </h1>
                {nameLocal && nameLocal !== nameEn && (
                  <p className="text-xl italic text-slate-400 sm:text-2xl">{nameLocal}</p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setFollowing((f) => !f)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition ${following
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                      : 'border-sky-400/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                      }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {following ? 'Following Country' : 'Follow Country'}
                  </button>
                  <Link
                    href={`/map?country=${encodeURIComponent(code)}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    View on Map
                  </Link>
                </div>
              </div>
            </div>

            {/* Completeness Badge */}
            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-900/60 px-5 py-3.5">
              <div className="relative flex h-16 w-16 items-center justify-center">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    fill="none"
                    stroke={score >= 80 ? '#10b981' : score >= 40 ? '#f59e0b' : '#f43f5e'}
                    strokeWidth="5"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-sm font-bold text-white">{score}%</span>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Dossier Confidence
                </div>
                <div className="text-sm font-semibold text-slate-200">
                  {score >= 80 ? 'High Coverage' : score >= 40 ? 'Moderate Coverage' : 'Developing'}
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 1B. RISK & OUTLOOK (TOP PANEL) */}
        <RiskOutlookTopPanel countryCode={code} />

        {/* 2. STRATEGIC OVERVIEW */}
        <SectionView sectionKey="demographics" countryCode={code} />
        <SectionView sectionKey="health" countryCode={code} />
        <SectionView sectionKey="treaties" countryCode={code} />
        <SectionView sectionKey="soft_power" countryCode={code} />
        <SectionView sectionKey="disinfo" countryCode={code} />
        {Array.isArray(summary?.relationships) && summary.relationships.length > 0 && (() => {
          const order: Record<string, number> = { hostile: 0, tense: 1, neutral: 2, partner: 3, ally: 4 };
          const sorted = [...summary.relationships].sort((a: any, b: any) => {
            const sa = order[String(a.relation_status || a.status || 'neutral').toLowerCase()] ?? 9;
            const sb = order[String(b.relation_status || b.status || 'neutral').toLowerCase()] ?? 9;
            return sa - sb;
          });
          return (
            <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
              <h2 className="mb-4 text-lg font-bold text-white">Key Bilateral Relations</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="pb-2 font-semibold">Counterparty</th>
                      <th className="pb-2 font-semibold">Status</th>
                      <th className="pb-2 font-semibold">Disputes Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {sorted.map((rel: any, idx: number) => {
                      const st = String(rel.relation_status || rel.status || 'neutral').toLowerCase();
                      const isHostile = st === 'hostile';
                      const pillCls = isHostile
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : st === 'tense'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : st === 'ally'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : st === 'partner'
                              ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                              : 'bg-slate-500/20 text-slate-300 border-slate-500/40';
                      const cpCode = rel.country_b_code || rel.other_country || rel.other || '';
                      return (
                        <tr key={rel.id || idx} className={isHostile ? 'bg-rose-950/30 text-rose-200' : 'text-slate-200'}>
                          <td className="py-2.5 pr-3 font-semibold">
                            <span className="inline-flex items-center gap-2">
                              {rel.counterparty_alpha2 && <CountryFlag iso={rel.counterparty_alpha2} size={18} />}
                              <span>{rel.counterparty_name || cpCode}</span>
                            </span>
                          </td>
                          <td className="py-2.5 pr-3">
                            <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${pillCls}`}>
                              {st}
                            </span>
                          </td>
                          <td className="py-2.5 text-slate-300">{rel.key_disputes || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })()}
        <SectionView sectionKey="governance_rights" countryCode={code} />
        {(() => {
          const gov = (profile as any)?.human_rights_governance || (profile as any)?.governance_rights || {};
          const clamp = (v: number) => Math.max(0, Math.min(100, Number.isFinite(v) ? v : 0));
          const ratingToScore = (r: unknown) => {
            const s = String(r || '').toLowerCase();
            if (s === 'good' || s === 'open') return 85;
            if (s === 'fair' || s === 'constrained') return 55;
            if (s === 'poor') return 30;
            if (s === 'severe' || s === 'closed') return 10;
            return 0;
          };
          const axes = [
            { label: 'Rule of Law', value: clamp(Number(gov.rule_of_law_index ?? 0) * 100) },
            { label: 'Corruption', value: clamp(Number(gov.corruption_perception ?? 0)) },
            { label: 'Press Freedom', value: clamp(Number(gov.press_freedom_score ?? 0)) },
            { label: 'Civic Space', value: ratingToScore(gov.civic_space_rating) },
            { label: 'Judicial Indep.', value: ratingToScore(gov.judicial_independence) },
          ];
          const cx = 110;
          const cy = 105;
          const maxR = 72;
          const pt = (i: number, pct: number) => {
            const angle = (-90 + i * 72) * (Math.PI / 180);
            const r = (clamp(pct) / 100) * maxR;
            return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
          };
          const polyPoints = axes.map((a, i) => pt(i, a.value)).join(' ');
          return (
            <section className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-md">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-200">
                5-Axis Governance Scorecard
              </h3>
              <div className="flex flex-wrap items-center gap-6">
                <svg viewBox="0 0 220 210" className="h-48 w-52 shrink-0" role="img" aria-label="5-Axis Governance Scorecard">
                  {[25, 50, 75, 100].map((ring) => (
                    <polygon
                      key={ring}
                      points={axes.map((_, i) => pt(i, ring)).join(' ')}
                      fill="none"
                      stroke="rgba(148,163,184,0.25)"
                      strokeWidth="1"
                    />
                  ))}
                  {axes.map((_, i) => (
                    <line
                      key={i}
                      x1={cx}
                      y1={cy}
                      x2={pt(i, 100).split(',')[0]}
                      y2={pt(i, 100).split(',')[1]}
                      stroke="rgba(148,163,184,0.25)"
                      strokeWidth="1"
                    />
                  ))}
                  <polygon
                    points={polyPoints}
                    fill="rgba(56,189,248,0.28)"
                    stroke="#38bdf8"
                    strokeWidth="2"
                  />
                </svg>
                <div className="grid flex-1 grid-cols-2 gap-2.5 text-xs sm:grid-cols-3">
                  {axes.map((a) => (
                    <div key={a.label} className="rounded-lg border border-white/10 bg-slate-900/50 px-3 py-2">
                      <p className="text-slate-400">{a.label}</p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-sky-300">{Math.round(a.value)}/100</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })()}
        <SectionView sectionKey="geography" countryCode={code} />
        <SectionView sectionKey="demographics" countryCode={code} />
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md"
        >
          <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-sky-400">
            Strategic Overview
          </div>
          <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
            Located in {region || 'its region'}, {nameEn} plays a crucial role in{' '}
            {subregion || region || 'regional'} dynamics. With a{' '}
            {politicalSystem || 'sovereign'} system, it maintains strategic relationships with{' '}
            {relationships.length > 0
              ? relationships.map((r) => r.other || r.other_country).filter(Boolean).join(', ')
              : 'key regional and global partners'}
            . Currently, its geopolitical posture is defined by{' '}
            {security.length > 0 ? 'active security monitoring' : 'regional stability and diplomatic engagement'}.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[region || 'Global Actor', politicalSystem || 'Sovereign State', score >= 80 ? 'High-Confidence Dossier' : 'Active Dossier'].map(
              (tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300"
                >
                  {tag}
                </span>
              )
            )}
          </div>
        </motion.section>

        {/* B) QUICK STATS (4-Column Grid) */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="min-h-[96px] rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-md transition-all hover:-translate-y-1 hover:bg-white/10"
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${stat.iconClass}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {stat.label}
                    </div>
                    <div className={`mt-0.5 truncate text-sm font-bold ${stat.value ? 'text-white' : 'text-slate-400 opacity-80'}`}>
                      {stat.value || 'Information Pending'}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </section>

        {/* ACTIVE ALERTS BANNER */}
        {activeAlerts.length > 0 && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <div className="font-bold text-rose-300">
              Active Alerts ({activeAlerts.length})
              {freshnessDays !== null && (
                <span className="ml-3 text-xs font-normal text-slate-400">
                  Updated {freshnessDays} days ago
                </span>
              )}
            </div>
            <div className="mt-2 space-y-1.5">
              {activeAlerts.map((a, idx) => (
                <div key={idx} className="text-xs">
                  <span className="font-semibold uppercase text-rose-300">[{a.severity}] </span>
                  <span className="font-semibold text-white">{a.alert_title}: </span>
                  <span className="text-slate-300">{a.trigger_rule_description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeAlerts.length === 0 && freshnessDays !== null && (
          <div className="text-right text-xs text-slate-400">
            Updated {freshnessDays} days ago
          </div>
        )}

        {/* MAIN CONTENT: 2/3 Left (Diplomacy & Security) + 1/3 Right (Economy & Relations) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT COLUMN (2/3) */}
          <div className="space-y-6 lg:col-span-2">
            {/* RISK & OUTLOOK (Phase 1) */}
            {(profile.risk_outlook?.overall_risk || profile.risk_outlook?.summary) && (
              <section className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 backdrop-blur-md">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-white">Risk &amp; Strategic Outlook</h2>
                  {profile.risk_outlook?.overall_risk && (
                    <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-0.5 text-xs font-semibold text-amber-300">
                      Risk: {profile.risk_outlook.overall_risk}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 mb-3 text-xs">
                  {profile.risk_outlook?.political_stability && (
                    <div className="rounded-xl border border-white/10 bg-slate-900/50 p-3">
                      <span className="text-slate-400">Political Stability: </span>
                      <span className="font-medium text-slate-200">{profile.risk_outlook.political_stability}</span>
                    </div>
                  )}
                  {profile.risk_outlook?.economic_outlook && (
                    <div className="rounded-xl border border-white/10 bg-slate-900/50 p-3">
                      <span className="text-slate-400">Economic Outlook: </span>
                      <span className="font-medium text-slate-200">{profile.risk_outlook.economic_outlook}</span>
                    </div>
                  )}
                </div>
                {profile.risk_outlook?.summary && (
                  <p className="text-sm leading-relaxed text-slate-300">{profile.risk_outlook.summary}</p>
                )}
              </section>
            )}

            {/* ENERGY & CRITICAL MINERALS */}
            <SectionView sectionKey="energy" countryCode={code} />

            {/* TECHNOLOGY, CYBER & SPACE */}
            <SectionView sectionKey="cyber_tech" countryCode={code} />

            {/* UPCOMING EVENTS (next 90 days) */}
            {upcomingEvents.length > 0 && (
              <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
                <h2 className="mb-4 text-lg font-bold text-white">Upcoming Events (Next 90 Days)</h2>
                <div className="space-y-3 border-l-2 border-teal-500/40 pl-4">
                  {upcomingEvents.map((ev, idx) => (
                    <div key={idx} className="text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-teal-400">{ev.start_date}</span>
                        <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] uppercase text-slate-300">
                          {ev.event_type}
                        </span>
                        <span className="font-semibold text-white">{ev.event_title}</span>
                      </div>
                      {ev.description && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">{ev.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* DEMOGRAPHICS & SOCIETY */}
            <SectionView sectionKey="demographics" countryCode={code} initialEntries={dossierSections.demographics ?? []} />

            {/* GEOGRAPHY, RESOURCES & ENVIRONMENT */}
            <SectionView sectionKey="geography" countryCode={code} initialEntries={dossierSections.geography ?? []} />

            {/* HUMAN RIGHTS & GOVERNANCE */}
            <SectionView sectionKey="governance_rights" countryCode={code} initialEntries={dossierSections.governance_rights ?? []} />

            {/* INFRASTRUCTURE & CONNECTIVITY */}
            <SectionView sectionKey="infrastructure" countryCode={code} initialEntries={dossierSections.infrastructure ?? []} />

            {/* LEGAL, TREATIES & COMPLIANCE */}
            <SectionView sectionKey="treaties" countryCode={code} initialEntries={dossierSections.treaties ?? []} />

            {/* CULTURE & SOFT POWER */}
            <SectionView sectionKey="soft_power" countryCode={code} initialEntries={dossierSections.soft_power ?? []} />

            {/* DISINFORMATION & INFLUENCE */}
            <SectionView sectionKey="disinfo" countryCode={code} initialEntries={dossierSections.disinfo ?? []} />

            {/* HEALTH & PANDEMIC SECURITY */}
            <SectionView sectionKey="health" countryCode={code} initialEntries={dossierSections.health ?? []} />

            {/* E) SECURITY & CONFLICT */}
            <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <ShieldAlert className="h-5 w-5 text-rose-400" />
                  Security Landscape
                </h2>
                <Link
                  href={`/security?country=${encodeURIComponent(code)}`}
                  className="text-xs font-semibold text-sky-400 hover:text-sky-300"
                >
                  Global security feed →
                </Link>
              </div>

              {security.length === 0 ? (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200 shadow-lg shadow-emerald-500/10">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
                  <div>
                    <div className="font-semibold text-emerald-300">Stable Region</div>
                    <div className="text-xs text-emerald-200/80">
                      No major armed conflicts or security incidents recorded in the last 30 days.
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {security.map((ev, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-white/10 border-l-4 border-l-rose-500 bg-slate-900/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-rose-300">
                          {ev.event_type || 'Security Event'}
                        </span>
                        <span className="rounded-md bg-white/5 px-2 py-0.5 text-slate-400">
                          {ev.event_date ? String(ev.event_date).slice(0, 10) : 'Recent'}
                        </span>
                      </div>
                      {ev.description && (
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                          {ev.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* F) UPCOMING SUMMITS (hidden if empty) */}
            {summits.length > 0 && (
              <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-sky-500/10 via-white/5 to-indigo-500/10 p-6 backdrop-blur-md">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                    <Calendar className="h-5 w-5 text-sky-400" />
                    Diplomatic Calendar
                  </h2>
                  <Link
                    href={`/summits?country=${encodeURIComponent(code)}`}
                    className="text-xs font-semibold text-sky-400 hover:text-sky-300"
                  >
                    All summits →
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {summits.map((s, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-white/10 bg-slate-900/60 p-4 transition-all hover:-translate-y-0.5 hover:bg-slate-900/80"
                    >
                      <div className="text-xs font-semibold text-sky-300">
                        {s.start_date ? String(s.start_date).slice(0, 10) : 'TBD'}
                      </div>
                      <div className="mt-1 text-sm font-bold text-white">{s.name}</div>
                      {s.location && (
                        <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{s.location}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDEBAR (1/3) */}
          <div className="space-y-6">
            {/* C) ECONOMY SNAPSHOT */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Economic Overview</h2>
                <Globe className="h-4 w-4 text-slate-400" />
              </div>

              {!gdpUsd ? (
                <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300">
                  <div className="font-semibold text-white">Data Under Review</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Economic indicators for {nameEn} are currently being compiled by our analysts.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Nominal GDP
                    </div>
                    <div className="mt-1 text-4xl font-extrabold tracking-tight text-white">
                      {formatCompactUsd(gdpUsd)}
                    </div>
                  </div>

                  {/* Lightweight SVG Sparkline */}
                  <div className="rounded-xl border border-white/10 bg-slate-900/50 p-3">
                    <svg viewBox="0 0 200 44" className="h-11 w-full overflow-visible">
                      <defs>
                        <linearGradient id="gdpSpark" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0,36 L40,30 L80,32 L120,20 L160,14 L200,6 L200,44 L0,44 Z"
                        fill="url(#gdpSpark)"
                      />
                      <polyline
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points="0,36 40,30 80,32 120,20 160,14 200,6"
                      />
                    </svg>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="rounded-xl border border-white/10 bg-slate-900/50 p-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        GDP Growth
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-sm font-bold text-white">
                        {typeof gdpGrowth === 'number' ? (
                          <>
                            {gdpGrowth >= 0 ? (
                              <TrendingUp className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <TrendingDown className="h-4 w-4 text-rose-400" />
                            )}
                            <span className={gdpGrowth >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                              {gdpGrowth > 0 ? `+${gdpGrowth}%` : `${gdpGrowth}%`}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400">Under Review</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-900/50 p-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Military Spend
                      </div>
                      <div className="mt-1 text-sm font-bold text-white">
                        {militaryUsd ? formatCompactUsd(militaryUsd) : <span className="text-xs text-slate-400">Under Review</span>}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {getContextualSummary('economy', { gdp_usd: gdpUsd })}
                  </p>
                </div>
              )}
            </motion.section>

            {/* D) KEY RELATIONSHIPS */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Handshake className="h-5 w-5 text-indigo-400" />
                  Diplomatic Ties
                </h2>
                <Link
                  href={`/relationships?country=${encodeURIComponent(code)}`}
                  className="text-xs font-semibold text-sky-400 hover:text-sky-300"
                >
                  View all →
                </Link>
              </div>

              {relationships.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300">
                  <div className="font-semibold text-white">Strategic Autonomy</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    No tracked bilateral relationships in the current index. {nameEn} maintains an independent foreign policy posture.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {relationships.map((r, i) => {
                    const other = r.other || r.other_country || 'Unknown';
                    const pair = r.pair || `${code}-${other}`;
                    return (
                      <Link
                        key={pair + i}
                        href={`/relationship/${encodeURIComponent(pair)}`}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/60 px-3.5 py-2.5 transition-all hover:-translate-y-0.5 hover:bg-white/10"
                      >
                        <div className="flex items-center gap-2.5">
                          <CountryFlag iso={other} size={20} />
                          <div>
                            <div className="text-sm font-semibold text-white">{other}</div>
                            {r.trade_usd ? (
                              <div className="text-[11px] text-slate-400">
                                Trade: {formatCompactUsd(r.trade_usd)}
                              </div>
                            ) : null}
                          </div>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusPillClass(
                            r.status
                          )}`}
                        >
                          {String(r.status || 'neutral').replace('_', ' ')}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </motion.section>
          </div>
        </div>

        {/* G) LATEST NEWS (Full Width Bottom) */}
        <section className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 text-lg font-bold text-white">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
              <Newspaper className="h-5 w-5 text-slate-300" />
              Intelligence Briefing
            </h2>
            <Link href="/news" className="text-xs font-semibold text-sky-400 hover:text-sky-300">
              All briefings →
            </Link>
          </div>

          {news.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300">
              <div className="font-semibold text-white">Quiet Briefing</div>
              <p className="mt-1 text-xs text-slate-400">
                The intelligence briefing is currently quiet. Check back later for updates.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {news.map((item, i) => (
                <a
                  key={i}
                  href={item.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-white/10 bg-slate-900/60 p-4 transition-all hover:bg-white/10"
                >
                  <div className="text-sm font-bold text-white group-hover:underline">
                    {item.title}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span>{item.source || 'NewsFree365'}</span>
                    <span className="inline-flex items-center gap-1">
                      {item.published_at ? String(item.published_at).slice(0, 10) : ''}
                      <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>
        {(() => {
          const domainEntries = Object.entries(dossierSections || {}).filter(
            ([, list]) => Array.isArray(list) && list.length > 0
          );

          const formatVal = (v: any): string => {
            if (v === null || v === undefined || v === '') return '';
            if (Array.isArray(v)) {
              return v
                .map((it) =>
                  it && typeof it === 'object'
                    ? Object.entries(it)
                      .filter(([, fv]) => fv !== null && fv !== undefined && fv !== '')
                      .map(([fk, fv]) => `${fk}: ${String(fv)}`)
                      .join(' · ')
                    : String(it)
                )
                .filter(Boolean)
                .join(' • ');
            }
            if (typeof v === 'object') {
              return Object.entries(v)
                .filter(([, fv]) => fv !== null && fv !== undefined && fv !== '')
                .map(([fk, fv]) => `${fk}: ${String(fv)}`)
                .join(' · ');
            }
            return String(v);
          };

          const dossierGroups: Array<{
            id: string;
            title: string;
            keys: string[];
            icon: any;
            accent: string;
          }> = [
              {
                id: 'A',
                title: 'Group A · Identity',
                keys: ['headline', 'summary', 'body', 'why_it_matters', 'impact'],
                icon: Fingerprint,
                accent: 'text-teal-600 dark:text-teal-400 border-teal-500/25 bg-teal-500/10',
              },
              {
                id: 'B',
                title: 'Group B · Analysis',
                keys: ['trend', 'outlook', 'caveats', 'methodology'],
                icon: TrendingUp,
                accent: 'text-sky-600 dark:text-sky-400 border-sky-500/25 bg-sky-500/10',
              },
              {
                id: 'C',
                title: 'Group C · Metrics',
                keys: ['key_numbers', 'as_of'],
                icon: BarChart3,
                accent: 'text-violet-600 dark:text-violet-400 border-violet-500/25 bg-violet-500/10',
              },
              {
                id: 'D',
                title: 'Group D · Source',
                keys: ['source_type', 'confidence_rationale', 'contradicting_sources'],
                icon: Database,
                accent: 'text-amber-600 dark:text-amber-400 border-amber-500/25 bg-amber-500/10',
              },
              {
                id: 'E',
                title: 'Group E · Actors',
                keys: ['actors', 'geographic_scope'],
                icon: Users,
                accent: 'text-emerald-600 dark:text-emerald-400 border-emerald-500/25 bg-emerald-500/10',
              },
              {
                id: 'F',
                title: 'Group F · Links',
                keys: ['related_sections', 'related_countries', 'tags'],
                icon: Link2,
                accent: 'text-indigo-600 dark:text-indigo-400 border-indigo-500/25 bg-indigo-500/10',
              },
              {
                id: 'G',
                title: 'Group G · Governance',
                keys: ['analyst', 'classification', 'severity_rationale', 'review_cycle'],
                icon: Scale,
                accent: 'text-rose-600 dark:text-rose-400 border-rose-500/25 bg-rose-500/10',
              },
            ];

          return (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-400">
                    <Layers className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                      Section Intelligence Dossier (Groups A–G)
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Structured domain briefs, analysis, metrics, sources, actors, links &amp; governance
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {domainEntries.length} domains
                </span>
              </div>

              {domainEntries.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                  No domain dossier records available yet for this country.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5">
                  {domainEntries.map(([secKey, list]) =>
                    (list || []).map((entry: any) => {
                      const p = entry?.payload || {};
                      const groupedKeySet = new Set(dossierGroups.flatMap((g) => g.keys));
                      const extraKeys = Object.keys(p).filter(
                        (k) =>
                          !groupedKeySet.has(k) &&
                          p[k] !== null &&
                          p[k] !== undefined &&
                          p[k] !== ''
                      );

                      const trendText = formatVal(p.trend).toLowerCase();
                      const isImproving =
                        trendText.includes('improv') ||
                        trendText.includes('up') ||
                        trendText.includes('positive');
                      const isDeclining =
                        trendText.includes('declin') ||
                        trendText.includes('worsen') ||
                        trendText.includes('down') ||
                        trendText.includes('negative');

                      return (
                        <article
                          key={`${secKey}-${entry.id}`}
                          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:p-5"
                        >
                          <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                            <div className="space-y-0.5">
                              <h3 className="flex items-center gap-2 text-base font-semibold capitalize tracking-tight text-slate-900 dark:text-slate-100">
                                <span className="h-2 w-2 rounded-full bg-teal-500" />
                                {secKey.replace(/_/g, ' ')}
                              </h3>
                              {p.headline && (
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {String(p.headline)}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {entry.confidence && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                                  <CheckCircle2 className="h-3 w-3" />
                                  {entry.confidence}
                                </span>
                              )}
                              {entry.status && (
                                <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                  {entry.status}
                                </span>
                              )}
                              {entry.last_verified && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                                  <Calendar className="h-3 w-3" />
                                  Verified {String(entry.last_verified).slice(0, 10)}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                            {dossierGroups.map((grp) => {
                              const GroupIcon = grp.icon;
                              const items = grp.keys
                                .map((k) => ({ k, txt: formatVal(p[k]), raw: p[k] }))
                                .filter((it) => it.txt.length > 0);
                              if (items.length === 0) return null;

                              return (
                                <div
                                  key={grp.title}
                                  className={`flex flex-col rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800/70 dark:bg-slate-950/60 ${grp.id === 'A' ? 'md:col-span-2 xl:col-span-1' : ''
                                    }`}
                                >
                                  <div className="mb-2.5 flex items-center gap-1.5 border-b border-slate-200/70 pb-1.5 dark:border-slate-800/60">
                                    <span
                                      className={`flex h-5 w-5 items-center justify-center rounded border ${grp.accent}`}
                                    >
                                      <GroupIcon className="h-3 w-3" />
                                    </span>
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                                      {grp.title}
                                    </span>
                                  </div>

                                  <dl className="space-y-2 text-xs">
                                    {items.map(({ k, txt, raw }) => {
                                      if (k === 'trend') {
                                        return (
                                          <div key={k} className="space-y-1">
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                              Trend
                                            </dt>
                                            <dd>
                                              <span
                                                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium ${isImproving
                                                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                                    : isDeclining
                                                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                                                      : 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                                                  }`}
                                              >
                                                {isDeclining ? (
                                                  <TrendingDown className="h-3.5 w-3.5 shrink-0" />
                                                ) : (
                                                  <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                                                )}
                                                <span>{txt}</span>
                                              </span>
                                            </dd>
                                          </div>
                                        );
                                      }

                                      if (k === 'actors' && Array.isArray(raw)) {
                                        return (
                                          <div key={k} className="space-y-1">
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                              Actors
                                            </dt>
                                            <dd className="flex flex-wrap gap-1.5">
                                              {raw.map((actor: any, idx: number) => (
                                                <span
                                                  key={idx}
                                                  className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                                                >
                                                  {typeof actor === 'string'
                                                    ? actor
                                                    : actor?.name || JSON.stringify(actor)}
                                                </span>
                                              ))}
                                            </dd>
                                          </div>
                                        );
                                      }

                                      if (k === 'key_numbers' && Array.isArray(raw)) {
                                        return (
                                          <div key={k} className="space-y-1">
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                              Key Numbers
                                            </dt>
                                            <dd className="grid grid-cols-1 gap-1.5">
                                              {raw.map((kn: any, idx: number) => {
                                                if (kn && typeof kn === 'object') {
                                                  const label =
                                                    kn.label || kn.name || kn.metric || 'Metric';
                                                  const value = kn.value ?? kn.score ?? '';
                                                  const suffix = [
                                                    kn.unit,
                                                    kn.year ? `(${kn.year})` : '',
                                                  ]
                                                    .filter(Boolean)
                                                    .join(' ');
                                                  return (
                                                    <div
                                                      key={idx}
                                                      className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/70"
                                                    >
                                                      <span className="truncate text-[11px] text-slate-600 dark:text-slate-300">
                                                        {String(label)}
                                                      </span>
                                                      <span className="shrink-0 font-semibold text-teal-600 dark:text-teal-300">
                                                        {String(value)} {suffix}
                                                      </span>
                                                    </div>
                                                  );
                                                }
                                                return (
                                                  <div
                                                    key={idx}
                                                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
                                                  >
                                                    {String(kn)}
                                                  </div>
                                                );
                                              })}
                                            </dd>
                                          </div>
                                        );
                                      }

                                      if (
                                        (k === 'tags' ||
                                          k === 'related_sections' ||
                                          k === 'related_countries') &&
                                        Array.isArray(raw)
                                      ) {
                                        return (
                                          <div key={k} className="space-y-1">
                                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                              {k.replace(/_/g, ' ')}
                                            </dt>
                                            <dd className="flex flex-wrap gap-1.5">
                                              {raw.map((item: any, idx: number) => (
                                                <span
                                                  key={idx}
                                                  className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:text-indigo-300"
                                                >
                                                  {typeof item === 'string'
                                                    ? item
                                                    : item?.name ||
                                                    item?.code ||
                                                    JSON.stringify(item)}
                                                </span>
                                              ))}
                                            </dd>
                                          </div>
                                        );
                                      }

                                      return (
                                        <div
                                          key={k}
                                          className="border-b border-slate-200/60 pb-1.5 last:border-b-0 last:pb-0 dark:border-slate-800/50"
                                        >
                                          <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                            {k.replace(/_/g, ' ')}
                                          </dt>
                                          <dd className="mt-0.5 whitespace-pre-wrap break-words leading-relaxed text-slate-800 dark:text-slate-200">
                                            {txt}
                                          </dd>
                                        </div>
                                      );
                                    })}
                                  </dl>
                                </div>
                              );
                            })}

                            {extraKeys.length > 0 && (
                              <div className="flex flex-col rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800/70 dark:bg-slate-950/60">
                                <div className="mb-2.5 flex items-center gap-1.5 border-b border-slate-200/70 pb-1.5 dark:border-slate-800/60">
                                  <span className="flex h-5 w-5 items-center justify-center rounded border border-slate-300 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                                    <Sparkles className="h-3 w-3" />
                                  </span>
                                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                    Additional Fields
                                  </span>
                                </div>
                                <dl className="space-y-2 text-xs">
                                  {extraKeys.map((k) => {
                                    const txt = formatVal(p[k]);
                                    return (
                                      <div
                                        key={k}
                                        className="border-b border-slate-200/60 pb-1.5 last:border-b-0 last:pb-0 dark:border-slate-800/50"
                                      >
                                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                          {k.replace(/_/g, ' ')}
                                        </dt>
                                        <dd className="mt-0.5 whitespace-pre-wrap break-words leading-relaxed text-slate-800 dark:text-slate-200">
                                          {txt}
                                        </dd>
                                      </div>
                                    );
                                  })}
                                </dl>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              )}
            </section>
          );
        })()}

        {/* Extended Country Intelligence & Dossier */}
        {(() => {
          const extendedSections = [
            { key: 'demographics_society', title: 'Demographics & Society' },
            { key: 'resources_environment', title: 'Resources & Environment' },
            { key: 'energy_minerals', title: 'Energy & Critical Minerals' },
            { key: 'tech_cyber_space', title: 'Technology, Cyber & Space' },
            { key: 'human_rights_governance', title: 'Human Rights & Governance' },
            { key: 'infrastructure_connectivity', title: 'Infrastructure & Connectivity' },
            { key: 'risk_outlook', title: 'Risk & Strategic Outlook' },
            { key: 'calendar_events', title: 'Upcoming Calendar & Summits' },
            { key: 'finance_investment', title: 'Finance & Investment' },
            { key: 'legal_treaties', title: 'Treaties & International Law' },
            { key: 'culture_soft_power', title: 'Culture & Soft Power' },
            { key: 'disinformation_influence', title: 'Disinformation & Influence' },
            { key: 'health_pandemic', title: 'Health & Pandemic Preparedness' },
            { key: 'sources_methodology', title: 'Sources & Methodology' },
          ];

          const parseObj = (raw: unknown): Record<string, unknown> => {
            if (!raw) return {};
            if (typeof raw === 'object' && !Array.isArray(raw)) return raw as Record<string, unknown>;
            if (typeof raw === 'string') {
              try {
                const parsed = JSON.parse(raw);
                return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
              } catch {
                return {};
              }
            }
            return {};
          };

          const formatVal = (val: unknown): string => {
            if (Array.isArray(val)) {
              return val
                .map((item) =>
                  item && typeof item === 'object'
                    ? Object.values(item as Record<string, unknown>)
                      .filter(Boolean)
                      .join(' — ')
                    : String(item)
                )
                .join(' • ');
            }
            if (val && typeof val === 'object') {
              return Object.entries(val as Record<string, unknown>)
                .filter(([, fv]) => fv !== null && fv !== undefined && fv !== '')
                .map(([fk, fv]) => `${fk.replace(/_/g, ' ')}: ${String(fv)}`)
                .join(' · ');
            }
            return String(val);
          };

          const populated = extendedSections
            .map((sec) => {
              const obj = parseObj((profile as Record<string, unknown>)?.[sec.key]);
              const entries = Object.entries(obj).filter(
                ([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)
              );
              return { ...sec, entries };
            })
            .filter((sec) => sec.entries.length > 0);

          if (populated.length === 0) return null;

          return (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-400">
                    <Globe className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                      Extended Country Intelligence
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Additional verified country profile &amp; domain indicators
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {populated.length} sections
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {populated.map(({ key, title, entries }) => (
                  <div
                    key={key}
                    className="break-inside-avoid rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
                  >
                    <div className="mb-2.5 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                      <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                        {title}
                      </h3>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                        {entries.length}
                      </span>
                    </div>
                    <dl className="grid grid-cols-1 gap-x-5 gap-y-2 text-xs sm:grid-cols-2">
                      {entries.map(([k, v]) => {
                        const display = formatVal(v);
                        const isWide =
                          display.length > 70 || Array.isArray(v) || (v !== null && typeof v === 'object');
                        return (
                          <div
                            key={k}
                            className={`border-b border-slate-100 pb-1.5 last:border-b-0 dark:border-slate-800/60 ${isWide ? 'sm:col-span-2' : ''
                              }`}
                          >
                            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              {k.replace(/_/g, ' ')}
                            </dt>
                            <dd className="mt-0.5 break-words leading-snug text-slate-800 dark:text-slate-200">
                              {display}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                ))}
              </div>
            </section>
          );
        })()}
      </main>
    </div>
  );
}
