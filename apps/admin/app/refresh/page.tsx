'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { getCadenceDays, getEntryAgeDays, getOverdueDays } from '@/lib/country/refresh-cadence';
import { RefreshCw, AlertTriangle, Clock, Filter } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

interface QueueEntry {
  id: number;
  country_code: string;
  section_key: string;
  payload?: { headline?: string; stale_flag?: boolean };
  as_of?: string | null;
  last_verified?: string | null;
  source_published_at?: string | null;
  data_age_days?: number | null;
  status: string;
}

export default function RefreshQueuePage() {
  const [entries, setEntries] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [sectionFilter, setSectionFilter] = useState('all');
  const [countryFilter, setCountryFilter] = useState('');
  const [bucketFilter, setBucketFilter] = useState<'all' | 'gt0' | 'gt90' | 'gt365'>('gt0');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/api/countries/sections/refresh-queue`, {
          credentials: 'include',
        });
        if (res.ok && active) {
          const data = await res.json();
          setEntries(Array.isArray(data?.entries) ? data.entries : []);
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

  const enriched = useMemo(() => {
    return entries
      .map((e) => {
        const ageDays = getEntryAgeDays(e);
        const overdueBy = getOverdueDays(e);
        return { ...e, ageDays, overdueBy, cadence: getCadenceDays(e.section_key) };
      })
      .sort((a, b) => b.overdueBy - a.overdueBy);
  }, [entries]);

  const totalOverdue = enriched.filter((e) => e.overdueBy > 0).length;
  const overdue90 = enriched.filter((e) => e.overdueBy > 90).length;
  const overdue365 = enriched.filter((e) => e.overdueBy > 365).length;

  const filtered = enriched.filter((e) => {
    if (sectionFilter !== 'all' && e.section_key !== sectionFilter) return false;
    if (countryFilter && !e.country_code.toLowerCase().includes(countryFilter.toLowerCase())) {
      return false;
    }
    if (bucketFilter === 'gt0' && e.overdueBy <= 0) return false;
    if (bucketFilter === 'gt90' && e.overdueBy <= 90) return false;
    if (bucketFilter === 'gt365' && e.overdueBy <= 365) return false;
    return true;
  });

  const sections = Array.from(new Set(enriched.map((e) => e.section_key))).sort();

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Refresh Queue</h1>
          <p className="text-sm text-slate-500">
            Published country intelligence entries sorted by overdue severity.
          </p>
        </div>
        <Link
          href="/refresh/bulk"
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Bulk Refresh by Source
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-amber-700">
            <Clock className="h-4 w-4" />
            Total Overdue
          </div>
          <p className="mt-1 text-2xl font-bold text-slate-900">{totalOverdue}</p>
        </div>
        <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-orange-700">
            <AlertTriangle className="h-4 w-4" />
            Overdue &gt; 90d
          </div>
          <p className="mt-1 text-2xl font-bold text-slate-900">{overdue90}</p>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-rose-700">
            <AlertTriangle className="h-4 w-4" />
            Overdue &gt; 365d
          </div>
          <p className="mt-1 text-2xl font-bold text-slate-900">{overdue365}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <Filter className="h-4 w-4 text-slate-400" />
        <select
          aria-label="Filter by section"
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
        >
          <option value="all">All Sections</option>
          {sections.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          aria-label="Filter by country code"
          type="text"
          placeholder="Country code (e.g. IND)"
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
        />
        <select
          aria-label="Filter by overdue bucket"
          value={bucketFilter}
          onChange={(e) => setBucketFilter(e.target.value as any)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
        >
          <option value="all">All Entries</option>
          <option value="gt0">Overdue (&gt; 0d)</option>
          <option value="gt90">Overdue &gt; 90d</option>
          <option value="gt365">Overdue &gt; 365d</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Section</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Headline</th>
              <th className="px-4 py-3">As Of</th>
              <th className="px-4 py-3">Age (d)</th>
              <th className="px-4 py-3">Overdue By</th>
              <th className="px-4 py-3">Source Published</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Loading refresh queue...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  No entries match the current filters.
                </td>
              </tr>
            ) : (
              filtered.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-900">{e.section_key}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-700">{e.country_code}</td>
                  <td className="px-4 py-3 text-slate-700 max-w-xs truncate">
                    {e.payload?.headline || '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600">{e.as_of || '—'}</td>
                  <td className="px-4 py-3 font-mono text-slate-700">
                    {e.ageDays !== null ? `${e.ageDays}d` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {e.overdueBy > 0 ? (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 font-mono font-semibold text-rose-700">
                        +{e.overdueBy}d
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-emerald-700">
                        On time
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-600">
                    {e.source_published_at || '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/countries/${encodeURIComponent(e.country_code)}?section=${encodeURIComponent(e.section_key)}`}
                      className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Refresh
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
