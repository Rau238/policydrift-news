'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { getCountryHref } from '../../lib/country/slug';
import { motion } from 'framer-motion';
import { Calendar, Globe, MapPin, Radar, Radio, Search } from 'lucide-react';
import { CountryFlag } from '../../../../packages/ui/src/components/CountryFlag';

interface SummitItem {
  id: number;
  name: string;
  summit_type: string;
  host_country: string | null;
  location: string | null;
  start_date: string;
  end_date: string | null;
  participating_countries: string[] | string | null;
  description: string | null;
  status: string;
}

const SUMMIT_TYPES = ['all', 'g20', 'g7', 'brics', 'nato', 'un', 'cop', 'asean', 'sco', 'other'];

function parseParticipants(raw: string[] | string | null): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map((c) => String(c).toUpperCase().trim()).filter(Boolean);
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map((c) => String(c).toUpperCase().trim()).filter(Boolean);
  } catch {
    // ignore
  }
  return String(raw)
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);
}

function formatDateRange(start: string, end: string | null): string {
  const s = new Date(start);
  if (Number.isNaN(s.getTime())) return start.slice(0, 10);
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
  const startStr = s.toLocaleDateString('en-US', opts);
  if (!end) return startStr;
  const e = new Date(end);
  if (Number.isNaN(e.getTime())) return startStr;
  return `${startStr} – ${e.toLocaleDateString('en-US', opts)}`;
}

function getDiffDays(start: string): number | null {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(start);
  target.setHours(0, 0, 0, 0);
  if (Number.isNaN(target.getTime())) return null;
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getSummitAccent(type: string) {
  const t = String(type || '').toUpperCase();
  if (t.includes('G20')) {
    return {
      stripe: 'border-l-blue-500',
      badge: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
      glow: 'hover:border-blue-400/40 hover:shadow-blue-500/10',
    };
  }
  if (t.includes('NATO')) {
    return {
      stripe: 'border-l-indigo-500',
      badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
      glow: 'hover:border-indigo-400/40 hover:shadow-indigo-500/10',
    };
  }
  if (t.includes('G7')) {
    return {
      stripe: 'border-l-amber-500',
      badge: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
      glow: 'hover:border-amber-400/40 hover:shadow-amber-500/10',
    };
  }
  if (t.includes('BRICS')) {
    return {
      stripe: 'border-l-emerald-500',
      badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
      glow: 'hover:border-emerald-400/40 hover:shadow-emerald-500/10',
    };
  }
  if (t.includes('UN')) {
    return {
      stripe: 'border-l-teal-500',
      badge: 'bg-teal-500/15 text-teal-300 border-teal-400/30',
      glow: 'hover:border-teal-400/40 hover:shadow-teal-500/10',
    };
  }
  return {
    stripe: 'border-l-cyan-500',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
    glow: 'hover:border-cyan-400/40 hover:shadow-cyan-500/10',
  };
}

export default function SummitsPage() {
  const [summits, setSummits] = useState<SummitItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [countryFilter, setCountryFilter] = useState('');
  const [countryNames, setCountryNames] = useState<Record<string, string>>({});
  const [countryAlpha2, setCountryAlpha2] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [summitsRes, countriesRes] = await Promise.all([
          fetch('/api/summits?status=upcoming&limit=50'),
          fetch('/api/countries?limit=250'),
        ]);
        if (summitsRes.ok && active) {
          const data = await summitsRes.json();
          setSummits(Array.isArray(data.items) ? data.items : []);
        }
        if (countriesRes.ok && active) {
          const cData = await countriesRes.json();
          const list = Array.isArray(cData.items) ? cData.items : [];
          const map: Record<string, string> = {};
          const a2Map: Record<string, string> = {};
          for (const c of list) {
            const code = String(c.code || c.iso_alpha3 || '').toUpperCase();
            if (code) {
              map[code] = c.name_en || c.name || code;
              if (c.code_alpha2) a2Map[code] = String(c.code_alpha2).toUpperCase();
            }
          }
          setCountryNames(map);
          setCountryAlpha2(a2Map);
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const cFilter = countryFilter.trim().toUpperCase();
    return summits.filter((s) => {
      const diff = getDiffDays(s.start_date);
      if (diff === null || diff < 0) return false;
      if (typeFilter !== 'all' && String(s.summit_type || '').toLowerCase() !== typeFilter) {
        return false;
      }
      if (q) {
        const hay = `${s.name} ${s.location || ''} ${s.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (cFilter) {
        const participants = parseParticipants(s.participating_countries);
        const host = String(s.host_country || '').toUpperCase();
        if (host !== cFilter && !participants.includes(cFilter)) return false;
      }
      return true;
    });
  }, [summits, search, typeFilter, countryFilter]);

  return (
    <div className="relative min-h-screen bg-[#070b14] bg-[radial-gradient(rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:22px_22px] text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-[#13092b] via-[#0b2538] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.22),transparent_65%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[linear-gradient(135deg,rgba(20,184,166,0.08)_25%,transparent_25%,transparent_50%,rgba(168,85,247,0.08)_50%,rgba(168,85,247,0.08)_75%,transparent_75%,transparent)] [background-size:44px_44px] [mask-image:linear-gradient(to_bottom,black_50%,transparent_100%)]" />
      <main className="relative z-10 mx-auto max-w-[1440px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Upcoming International Summits
          </h1>
          <p className="text-sm text-slate-400">
            Global calendar of upcoming multilateral, bilateral, and regional diplomatic summits.
          </p>
        </header>

        {/* Glassmorphic Top Filter Bar */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search summit name or location..."
              className={`w-full rounded-xl border bg-slate-950/70 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none transition ${search.trim()
                ? 'border-cyan-400/60 ring-1 ring-cyan-400/30'
                : 'border-white/10 focus:border-cyan-400/50'
                }`}
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className={`w-full rounded-xl border bg-slate-950/70 px-3 py-2.5 text-sm text-white uppercase focus:outline-none transition ${typeFilter !== 'all'
              ? 'border-cyan-400/60 ring-1 ring-cyan-400/30'
              : 'border-white/10 focus:border-cyan-400/50'
              }`}
          >
            {SUMMIT_TYPES.map((t) => (
              <option key={t} value={t} className="bg-slate-900 text-white">
                {t === 'all' ? 'All Summit Types' : t.toUpperCase()}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            placeholder="Filter by ISO3 country (e.g. IND, USA)..."
            className={`w-full rounded-xl border bg-slate-950/70 px-3 py-2.5 font-mono text-sm text-white placeholder:font-sans placeholder:text-slate-500 focus:outline-none transition ${countryFilter.trim()
              ? 'border-cyan-400/60 ring-1 ring-cyan-400/30'
              : 'border-white/10 focus:border-cyan-400/50'
              }`}
          />
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-2xl border border-white/10 bg-white/5"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-16 text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-400/30">
              <Radar className="h-6 w-6" />
            </span>
            <p className="text-sm font-medium text-slate-300">
              No summits found. Adjust your filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s, idx) => {
              const participants = parseParticipants(s.participating_countries);
              const visibleParticipants = participants.slice(0, 7);
              const extraCount = participants.length - visibleParticipants.length;
              const diff = getDiffDays(s.start_date);
              const accent = getSummitAccent(s.summit_type);

              return (
                <motion.article
                  key={s.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.05, 0.4) }}
                  className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg shadow-black/20 transition-colors duration-200 hover:border-slate-700 hover:bg-slate-900"
                >
                  <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${String(s.summit_type || '').toUpperCase().includes('G20')
                    ? 'from-sky-500 to-blue-600'
                    : String(s.summit_type || '').toUpperCase().includes('NATO')
                      ? 'from-indigo-500 to-violet-600'
                      : String(s.summit_type || '').toUpperCase().includes('G7')
                        ? 'from-amber-500 to-orange-600'
                        : String(s.summit_type || '').toUpperCase().includes('BRICS')
                          ? 'from-emerald-500 to-teal-600'
                          : 'from-cyan-500 to-teal-500'
                    }`} />
                  {/* Header Row */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-xl font-bold text-white">{s.name}</h2>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${accent.badge}`}
                      >
                        {s.summit_type || 'SUMMIT'}
                      </span>
                    </div>

                    {diff === 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300 ring-1 ring-rose-400/40 animate-pulse">
                        <Radio className="h-3.5 w-3.5" />
                        LIVE NOW
                      </span>
                    ) : diff !== null && diff < 30 ? (
                      <span className="inline-flex items-center rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-300 ring-1 ring-amber-400/30 animate-pulse">
                        IN {diff} {diff === 1 ? 'DAY' : 'DAYS'}
                      </span>
                    ) : diff !== null ? (
                      <span className="inline-flex items-center rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wide text-cyan-300 ring-1 ring-cyan-400/30">
                        IN {diff} DAYS
                      </span>
                    ) : null}
                  </div>

                  {/* Sub-header Row */}
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5 font-mono text-slate-200">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatDateRange(s.start_date, s.end_date)}
                    </span>
                    {s.location && (
                      <span className="inline-flex items-center gap-1.5 text-slate-300">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {s.location}
                      </span>
                    )}
                    {s.host_country && (
                      <Link
                        href={getCountryHref(s.host_country, countryNames[s.host_country.toUpperCase()])}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-xs font-semibold text-cyan-300 hover:border-cyan-400/40"
                      >
                        <span>Host:</span>
                        <CountryFlag iso={countryAlpha2[s.host_country.toUpperCase()] || s.host_country} size={14} />
                        <span>
                          {countryNames[s.host_country.toUpperCase()]
                            ? `${countryNames[s.host_country.toUpperCase()]} (${s.host_country})`
                            : s.host_country}
                        </span>
                      </Link>
                    )}
                  </div>

                  {/* Description */}
                  {s.description && (
                    <p className="mt-3 hidden text-sm leading-relaxed text-slate-300 line-clamp-2 sm:block">
                      {s.description}
                    </p>
                  )}

                  {/* Participants (all full country names) */}
                  {participants.length > 0 && (
                    <div className="mt-4 border-t border-white/10 pt-3 space-y-2">
                      <span className="block text-xs font-medium text-slate-400">
                        Participants ({participants.length}):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {participants.map((c) => (
                          <Link
                            key={c}
                            href={getCountryHref(c, countryNames[c])}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40 hover:bg-white/10 hover:text-white"
                          >
                            <CountryFlag iso={countryAlpha2[c] || c} size={14} />
                            <span>{countryNames[c] ? `${countryNames[c]} (${c})` : c}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
