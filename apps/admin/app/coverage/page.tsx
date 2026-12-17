'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4115';

interface CoverageRow {
  country_code: string;
  section_key: string;
  published: number;
  draft: number;
  legacy: number;
  thin: number;
  contested: number;
  stale: number;
}

export default function CoverageDashboardPage() {
  const [summary, setSummary] = useState({ total: 0, pct_rich: 0, pct_thin: 0, pct_stale: 0, pct_contested: 0 });
  const [rows, setRows] = useState<CoverageRow[]>([]);
  const [countryFilter, setCountryFilter] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [sortBy, setSortBy] = useState<keyof CoverageRow>('thin');

  useEffect(() => {
    fetch(`${API_BASE}/api/admin/coverage`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => {
        if (d.summary) setSummary(d.summary);
        if (Array.isArray(d.rows)) setRows(d.rows);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return rows
      .filter((r) => (!countryFilter || r.country_code.includes(countryFilter.toUpperCase())))
      .filter((r) => (!sectionFilter || r.section_key.includes(sectionFilter.toLowerCase())))
      .sort((a, b) => Number(b[sortBy]) - Number(a[sortBy]));
  }, [rows, countryFilter, sectionFilter, sortBy]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6 text-slate-100">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Country Intelligence Coverage</h1>
        <div className="flex gap-2">
          <Link href="/backfill" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs hover:bg-slate-800">
            Bulk Backfill
          </Link>
          <Link href="/import" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs hover:bg-slate-800">
            CSV Import
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {[
          ['Total Entries', summary.total],
          ['% Rich', `${summary.pct_rich}%`],
          ['% Thin', `${summary.pct_thin}%`],
          ['% Stale (>90d)', `${summary.pct_stale}%`],
          ['% Contested', `${summary.pct_contested}%`],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="text-xs text-slate-400">{label}</div>
            <div className="mt-1 text-2xl font-bold text-teal-400">{val}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          placeholder="Filter country (e.g. IND)"
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs"
        />
        <input
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          placeholder="Filter section"
          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 text-slate-400">
            <tr>
              <th className="p-3">Country</th>
              <th className="p-3">Section</th>
              {(['published', 'draft', 'legacy', 'thin', 'contested', 'stale'] as const).map((col) => (
                <th key={col} className="cursor-pointer p-3 capitalize hover:text-white" onClick={() => setSortBy(col)}>
                  {col} {sortBy === col ? '↓' : ''}
                </th>
              ))}
              <th className="p-3">Data age</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.map((r) => (
              <tr key={`${r.country_code}-${r.section_key}`} className="hover:bg-slate-900/50">
                <td className="p-3 font-mono font-semibold text-teal-300">
                  <Link href={`/countries/${r.country_code}/edit`}>{r.country_code}</Link>
                </td>
                <td className="p-3">{r.section_key}</td>
                <td className="p-3">{r.published}</td>
                <td className="p-3">{r.draft}</td>
                <td className="p-3">{r.legacy}</td>
                <td className="p-3 text-amber-400">{r.thin}</td>
                <td className="p-3">{r.contested}</td>
                <td className={`p-3 ${r.stale > 0 ? 'font-semibold text-rose-400' : ''}`}>{r.stale}</td>
                <td className="p-3">
                  {typeof (r as any).data_age_days === 'number' ? (
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                        (r as any).data_age_days > 730
                          ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                          : (r as any).data_age_days >= 365
                            ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                            : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {(r as any).data_age_days}d ·{' '}
                      {(r as any).data_age_days > 730
                        ? 'Stale'
                        : (r as any).data_age_days >= 365
                          ? '>1y'
                          : 'Current'}
                    </span>
                  ) : (
                    <span className="text-slate-500">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
