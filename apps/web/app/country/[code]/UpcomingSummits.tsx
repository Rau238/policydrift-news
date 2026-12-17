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
      badge: 'bg-blue-50 text-blue-700 border-blue-200',
      hover: 'hover:border-blue-300 hover:shadow-md',
    };
  }
  if (t.includes('NATO')) {
    return {
      stripe: 'border-l-indigo-500',
      badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      hover: 'hover:border-indigo-300 hover:shadow-md',
    };
  }
  if (t.includes('G7')) {
    return {
      stripe: 'border-l-amber-500',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      hover: 'hover:border-amber-300 hover:shadow-md',
    };
  }
  if (t.includes('UN')) {
    return {
      stripe: 'border-l-teal-500',
      badge: 'bg-teal-50 text-teal-700 border-teal-200',
      hover: 'hover:border-teal-300 hover:shadow-md',
    };
  }
  return {
    stripe: 'border-l-sky-500',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    hover: 'hover:border-sky-300 hover:shadow-md',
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
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600">
            <Calendar className="h-3.5 w-3.5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">
              Upcoming International Summits
            </h2>
            <p className="text-[11px] text-slate-500">
              {nextDiff !== null
                ? nextDiff === 0
                  ? 'Major diplomatic summit is live today'
                  : `Next major summit in ${nextDiff} ${nextDiff === 1 ? 'day' : 'days'}`
                : 'Diplomatic Calendar'}
            </p>
          </div>
        </div>
        <Link
          href={`/summits?country=${encodeURIComponent(countryCode)}`}
          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
        >
          <span>View all summits</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
          ))}
        </div>
      ) : summits.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600 ring-1 ring-sky-200">
              <Calendar className="h-4 w-4" />
            </span>
            <p className="text-xs text-slate-600">
              No upcoming summits scheduled for this country.
            </p>
          </div>
          <Link
            href="/summits"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <span>Browse Global Summits</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {summits.map((s, idx) => {
            const diff = getDiffDays(s.start_date);
            const accent = getSummitAccent(s.summit_type);
            const isLive = diff === 0;
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.05 }}
                className={`group rounded-xl border border-slate-200 border-l-4 ${accent.stripe} ${accent.hover} bg-white p-3.5 shadow-sm transition-all duration-200`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${accent.badge}`}
                  >
                    {s.summit_type || 'SUMMIT'}
                  </span>

                  {isLive ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200 animate-pulse">
                      <Radio className="h-2.5 w-2.5" />
                      LIVE
                    </span>
                  ) : diff !== null ? (
                    <span className="inline-flex shrink-0 items-center rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 ring-1 ring-amber-200">
                      {diff}d
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-2 text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                  {s.name}
                </h3>

                <div className="mt-2 space-y-1 text-[11px] text-slate-600">
                  <p className="font-mono text-slate-700">
                    {formatDateRange(s.start_date, s.end_date)}
                  </p>
                  {(s.location || s.host_country) && (
                    <p className="flex items-center gap-1 text-slate-500 truncate">
                      <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                      <span className="truncate">
                        {[s.location, s.host_country].filter(Boolean).join(' · ')}
                      </span>
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium capitalize text-slate-600">
                    {s.status || 'upcoming'}
                  </span>
                  <Link
                    href={`/summits?country=${encodeURIComponent(countryCode)}`}
                    className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <span>Details</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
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
