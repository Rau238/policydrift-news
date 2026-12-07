'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface CountryHealthRow {
  code: string;
  name: string;
  has_economy: number;
  has_military: number;
  has_trade: number;
  has_sanctions: number;
  has_history: number;
  has_news: number;
  completeness_score: number;
}

interface RelationshipHealthRow {
  pair: string;
  status: string;
  has_diplomatic: number;
  has_strategic: number;
  has_defence: number;
  has_trade: number;
  has_border: number;
  has_tensions: number;
  has_treaties: number;
  has_history: number;
  timeline_count: number;
  news_24h: number;
  completeness: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

function StatusDot({ ok, score }: { ok: number; score: number }) {
  const color = ok ? 'bg-emerald-500' : score >= 50 || score >= 3 ? 'bg-amber-400' : 'bg-red-500';
  return <span className={`inline-block h-3 w-3 rounded-full ${color}`} title={ok ? 'Present' : 'Missing'} />;
}

export default function AdminCountriesHealthPage() {
  const [tab, setTab] = useState<'countries' | 'relationships'>('countries');
  const [rows, setRows] = useState<CountryHealthRow[]>([]);
  const [relRows, setRelRows] = useState<RelationshipHealthRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiFetch(`${API_BASE}/api/countries/health`).then((r) => r.json()).catch(() => ({ countries: [] })),
      apiFetch(`${API_BASE}/api/relationships/health`).then((r) => r.json()).catch(() => ({ relationships: [] })),
    ])
      .then(([cData, rData]) => {
        setRows(Array.isArray(cData?.countries) ? cData.countries : []);
        setRelRows(Array.isArray(rData?.relationships) ? rData.relationships : []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleExportCountriesCsv = () => {
    const header = ['code', 'name', 'missing_fields', 'completeness_score'].join(',');
    const lines = rows.map((r) => {
      const missing: string[] = [];
      if (!r.has_economy) missing.push('economy');
      if (!r.has_military) missing.push('military');
      if (!r.has_trade) missing.push('trade');
      if (!r.has_sanctions) missing.push('sanctions');
      if (!r.has_history) missing.push('history');
      if (!r.has_news) missing.push('news');
      return [
        r.code,
        `"${String(r.name || '').replace(/"/g, '""')}"`,
        `"${missing.join(';')}"`,
        `${r.completeness_score}/6`,
      ].join(',');
    });
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'countries-missing-fields.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportRelationshipsCsv = () => {
    const header = ['pair', 'missing_fields'].join(',');
    const lines = relRows
      .map((r) => {
        const missing: string[] = [];
        if (!r.has_diplomatic) missing.push('diplomatic_relations');
        if (!r.has_strategic) missing.push('strategic_partnership');
        if (!r.has_defence) missing.push('defence_cooperation');
        if (!r.has_trade) missing.push('trade_relations');
        if (!r.has_border) missing.push('border_disputes');
        if (!r.has_tensions) missing.push('political_tensions');
        if (!r.has_treaties) missing.push('treaties');
        if (!r.has_history) missing.push('historical_developments');
        return missing.length > 0 ? `${r.pair},"${missing.join(';')}"` : null;
      })
      .filter(Boolean) as string[];

    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'relationships-missing-dimensions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Data Completeness Dashboard</h1>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setTab('countries')}
              className={`rounded px-3 py-1.5 text-sm font-medium ${
                tab === 'countries' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              Countries ({rows.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('relationships')}
              className={`rounded px-3 py-1.5 text-sm font-medium ${
                tab === 'relationships' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              Relationships ({relRows.length})
            </button>
          </div>
        </div>

        {tab === 'countries' ? (
          <button
            type="button"
            onClick={handleExportCountriesCsv}
            disabled={rows.length === 0}
            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Export missing fields CSV
          </button>
        ) : (
          <button
            type="button"
            onClick={handleExportRelationshipsCsv}
            disabled={relRows.length === 0}
            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Export missing dimensions CSV
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading completeness metrics...</p>
      ) : tab === 'countries' ? (
        <div className="overflow-x-auto rounded border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3">Country</th>
                <th className="px-3 py-3 text-center">Economy</th>
                <th className="px-3 py-3 text-center">Military</th>
                <th className="px-3 py-3 text-center">Trade</th>
                <th className="px-3 py-3 text-center">Sanctions</th>
                <th className="px-3 py-3 text-center">History</th>
                <th className="px-3 py-3 text-center">News</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r.code} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">
                    <a href={`/countries/${r.code}`} className="text-blue-600 hover:underline">
                      {r.name} ({r.code})
                    </a>
                  </td>
                  <td className="px-3 py-2 text-center"><StatusDot ok={r.has_economy} score={r.completeness_score} /></td>
                  <td className="px-3 py-2 text-center"><StatusDot ok={r.has_military} score={r.completeness_score} /></td>
                  <td className="px-3 py-2 text-center"><StatusDot ok={r.has_trade} score={r.completeness_score} /></td>
                  <td className="px-3 py-2 text-center"><StatusDot ok={r.has_sanctions} score={r.completeness_score} /></td>
                  <td className="px-3 py-2 text-center"><StatusDot ok={r.has_history} score={r.completeness_score} /></td>
                  <td className="px-3 py-2 text-center"><StatusDot ok={r.has_news} score={r.completeness_score} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-600">
              <tr>
                <th className="px-3 py-3">Pair</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-2 py-3 text-center">Dipl</th>
                <th className="px-2 py-3 text-center">Strat</th>
                <th className="px-2 py-3 text-center">Def</th>
                <th className="px-2 py-3 text-center">Trade</th>
                <th className="px-2 py-3 text-center">Border</th>
                <th className="px-2 py-3 text-center">Tens</th>
                <th className="px-2 py-3 text-center">Treaties</th>
                <th className="px-2 py-3 text-center">History</th>
                <th className="px-2 py-3 text-center">Timeline#</th>
                <th className="px-2 py-3 text-center">News24h</th>
                <th className="px-3 py-3 text-right">Completeness</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {relRows.map((r) => {
                const inconsistent =
                  (r.status === 'hostile' || r.status === 'at_war') && !r.has_tensions;
                return (
                  <tr
                    key={r.pair}
                    className={inconsistent ? 'bg-amber-50 hover:bg-amber-100/70' : 'hover:bg-gray-50'}
                    title={inconsistent ? 'Inconsistency: hostile/at_war status with empty political_tensions' : undefined}
                  >
                    <td className="px-3 py-2 font-medium">
                      <a href={`/relationships/${r.pair}/edit`} className="text-blue-600 hover:underline">
                        {r.pair}
                      </a>
                      {inconsistent && (
                        <span className="ml-2 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                          Check tensions
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 capitalize">{r.status}</td>
                    <td className="px-2 py-2 text-center"><StatusDot ok={r.has_diplomatic} score={r.completeness} /></td>
                    <td className="px-2 py-2 text-center"><StatusDot ok={r.has_strategic} score={r.completeness} /></td>
                    <td className="px-2 py-2 text-center"><StatusDot ok={r.has_defence} score={r.completeness} /></td>
                    <td className="px-2 py-2 text-center"><StatusDot ok={r.has_trade} score={r.completeness} /></td>
                    <td className="px-2 py-2 text-center"><StatusDot ok={r.has_border} score={r.completeness} /></td>
                    <td className="px-2 py-2 text-center"><StatusDot ok={r.has_tensions} score={r.completeness} /></td>
                    <td className="px-2 py-2 text-center"><StatusDot ok={r.has_treaties} score={r.completeness} /></td>
                    <td className="px-2 py-2 text-center"><StatusDot ok={r.has_history} score={r.completeness} /></td>
                    <td className="px-2 py-2 text-center">{r.timeline_count}</td>
                    <td className="px-2 py-2 text-center">{r.news_24h}</td>
                    <td className="px-3 py-2 text-right font-medium">{r.completeness}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
