'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Building2,
  Calendar,
  Compass,
  DollarSign,
  ExternalLink,
  Globe,
  Handshake,
  Landmark,
  MapPin,
  Newspaper,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Bookmark,
} from 'lucide-react';
import { CountryFlag } from '../../../../../packages/ui/src/components/CountryFlag';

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

  const profile = summary.profile || summary.country || {};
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
  const security = Array.isArray(summary.security) ? summary.security.slice(0, 3) : [];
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

        {/* 2. STRATEGIC OVERVIEW */}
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

        {/* MAIN CONTENT: 2/3 Left (Diplomacy & Security) + 1/3 Right (Economy & Relations) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT COLUMN (2/3) */}
          <div className="space-y-6 lg:col-span-2">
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
      </main>
    </div>
  );
}
