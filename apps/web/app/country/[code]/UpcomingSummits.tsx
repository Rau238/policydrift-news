'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, MapPin, Radio } from 'lucide-react';

interface SummitItem {
  id: number;
  name: string;
  summit_type: string;
  host_country: string | null;
  location: string | null;
  start_date: string;
  end_date: string | null;
  status: string;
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
      badge: 'bg-blue-500/20 text-blue-300 border-blue-400/30',
      hover: 'hover:border-blue-400/50 hover:shadow-blue-500/10',
    };
  }
  if (t.includes('NATO')) {
    return {
      stripe: 'border-l-indigo-500',
      badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
      hover: 'hover:border-indigo-400/50 hover:shadow-indigo-500/10',
    };
  }
  if (t.includes('G7')) {
    return {
      stripe: 'border-l-amber-500',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
      hover: 'hover:border-amber-400/50 hover:shadow-amber-500/10',
    };
  }
  if (t.includes('UN')) {
    return {
      stripe: 'border-l-teal-500',
      badge: 'bg-teal-500/20 text-teal-300 border-teal-400/30',
      hover: 'hover:border-teal-400/50 hover:shadow-teal-500/10',
    };
  }
  return {
    stripe: 'border-l-cyan-500',
    badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
    hover: 'hover:border-cyan-400/50 hover:shadow-cyan-500/10',
  };
}

export default function UpcomingSummits({ countryCode }: { countryCode: string }) {
  const [summits, setSummits] = useState<SummitItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(
          `/api/summits?country=${encodeURIComponent(countryCode)}&status=upcoming&limit=5`
        );
        if (res.ok && active) {
          const data = await res.json();
          const items = (Array.isArray(data.items) ? data.items : []).filter(
            (item: SummitItem) => {
              const d = getDiffDays(item.start_date);
              return d !== null && d >= 0;
            }
          );
          setSummits(items.slice(0, 5));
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
  }, [countryCode]);

  const nextDiff = summits.length > 0 ? getDiffDays(summits[0].start_date) : null;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-[#0d152a] to-slate-950 p-6 text-white shadow-xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">
            Upcoming International Summits
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {nextDiff !== null
              ? nextDiff === 0
                ? 'Major diplomatic summit is live today'
                : `Next major summit in ${nextDiff} ${nextDiff === 1 ? 'day' : 'days'}`
              : 'Diplomatic Calendar'}
          </p>
        </div>
        <Link
          href="/summits"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
        >
          <span>View all summits</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl border border-white/10 bg-white/[0.04]" />
          ))}
        </div>
      ) : summits.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-10 text-center">
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-400/30">
            <Calendar className="h-5 w-5" />
          </span>
          <p className="max-w-md text-sm text-slate-300">
            No upcoming summits scheduled for this country. Check back later for diplomatic updates.
          </p>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible md:pb-0">
          {summits.map((s, idx) => {
            const diff = getDiffDays(s.start_date);
            const accent = getSummitAccent(s.summit_type);
            const isLive = diff === 0;
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.08 }}
                className={`group min-w-[280px] flex-1 rounded-xl border border-white/10 border-l-4 ${accent.stripe} ${accent.hover} bg-white/[0.04] p-4 backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:shadow-lg`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${accent.badge}`}
                    >
                      {s.summit_type || 'SUMMIT'}
                    </span>
                    <h3 className="text-base font-bold text-white leading-snug">
                      {s.name}
                    </h3>
                  </div>

                  {isLive ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold text-rose-300 ring-1 ring-rose-400/40 animate-pulse">
                      <Radio className="h-3 w-3" />
                      LIVE NOW
                    </span>
                  ) : diff !== null ? (
                    <motion.span
                      animate={{ scale: [1, 1.04, 1] }}
                      transition={{ duration: 2.4, repeat: Infinity }}
                      className="inline-flex shrink-0 items-center rounded-full bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-300 ring-1 ring-amber-400/30"
                    >
                      IN {diff} {diff === 1 ? 'DAY' : 'DAYS'}
                    </motion.span>
                  ) : null}
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-300">
                  <p className="font-mono text-slate-200">
                    {formatDateRange(s.start_date, s.end_date)}
                  </p>
                  {s.location && (
                    <p className="flex items-center gap-1.5 text-slate-400">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{s.location}</span>
                    </p>
                  )}
                </div>

                <div className="mt-4 border-t border-white/10 pt-3">
                  <Link
                    href={`/summits?country=${encodeURIComponent(countryCode)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
                  >
                    <span>View Summit Details</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
