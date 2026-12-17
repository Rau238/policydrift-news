'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { getOverdueDays } from '@/lib/country/refresh-cadence';
import { ArrowLeft, Layers, RefreshCw } from 'lucide-react';

const API_BASE = '';

interface BulkEntry {
  id: number;
  country_code: string;
  section_key: string;
  source_name?: string | null;
  as_of?: string | null;
  last_verified?: string | null;
  data_age_days?: number | null;
  payload?: { headline?: string };
}

export default function BulkRefreshPage() {
  const [entries, setEntries] = useState<BulkEntry[]>([]);
  const [section, setSection] = useState('all');
  const [loading, setLoading] = useState(true);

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

  const staleEntries = useMemo(() => {
    return entries.filter((e) => {
      if (section !== 'all' && e.section_key !== section) return false;
      return getOverdueDays(e) > 0;
    });
  }, [entries, section]);

  const groupedBySource = useMemo(() => {
    const map: Record<string, BulkEntry[]> = {};
    for (const e of staleEntries) {
      const src = e.source_name || 'Unspecified Source';
      if (!map[src]) map[src] = [];
      map[src].push(e);
    }
    return Object.entries(map).sort((a, b) => b[1].length - a[1].length);
  }, [staleEntries]);

  const sections = Array.from(new Set(entries.map((e) => e.section_key))).sort();

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/refresh"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Refresh Queue
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Bulk Refresh by Source</h1>
          <p className="text-sm text-slate-500">
            Stale entries grouped by source so admins can batch-update efficiently.
          </p>
        </div>
        <select
          aria-label="Filter by section"
          value={section}
          onChange={(e) => setSection(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="all">All Sections</option>
          {sections.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading stale entries...
        </div>
      ) : groupedBySource.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No stale entries found for the selected section.
        </div>
      ) : (
        <div className="space-y-4">
          {groupedBySource.map(([source, items]) => (
            <div key={source} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-sm font-bold text-slate-900">{source}</h2>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  {items.length} stale
                </span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    href={`/countries/${encodeURIComponent(item.country_code)}?section=${encodeURIComponent(item.section_key)}`}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs hover:border-indigo-200 hover:bg-indigo-50/40"
                  >
                    <span className="font-medium text-slate-800">
                      <span className="font-mono font-bold text-indigo-700">{item.country_code}</span> ·{' '}
                      {item.section_key}
                    </span>
                    <RefreshCw className="h-3.5 w-3.5 text-indigo-600" />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
