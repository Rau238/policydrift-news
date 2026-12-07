'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '@/lib/api';

interface AuditRow {
  id: number;
  created_at: string;
  actor: string;
  pair: string;
  field_name: string;
  old_value: string | null;
  new_value: string | null;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

function truncate(val: string | null, len = 60): string {
  if (!val) return '—';
  return val.length > len ? `${val.slice(0, len)}…` : val;
}

export default function AdminRelationshipsAuditPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [pair, setPair] = useState('');
  const [actor, setActor] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAudit = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (pair.trim()) qs.set('pair', pair.trim().toUpperCase());
      if (actor.trim()) qs.set('actor', actor.trim());
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);

      const res = await apiFetch(`${API_BASE}/api/relationships/audit?${qs.toString()}`, {
        credentials: 'include',
      });
      const data = await res.json();
      setLogs(Array.isArray(data?.logs) ? data.logs : []);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [pair, actor, from, to]);

  useEffect(() => {
    loadAudit();
  }, [loadAudit]);

  return (
    <div className="mx-auto max-w-6xl p-6 space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold">Relationships Audit Log</h1>
        <p className="text-sm text-gray-500">Read-only history of edits to bilateral relationships.</p>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <input
          type="text"
          value={pair}
          onChange={(e) => setPair(e.target.value)}
          placeholder="Pair (e.g. CHN-USA)"
          className="rounded border px-3 py-2 text-sm w-44"
        />
        <input
          type="text"
          value={actor}
          onChange={(e) => setActor(e.target.value)}
          placeholder="Actor"
          className="rounded border px-3 py-2 text-sm w-44"
        />
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="rounded border px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="rounded border px-3 py-2 text-sm"
        />
      </div>

      <div className="overflow-x-auto rounded border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Pair</th>
              <th className="px-4 py-3">Field</th>
              <th className="px-4 py-3">Old → New</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  Loading audit logs...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  No audit entries found.
                </td>
              </tr>
            ) : (
              logs.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-2 text-xs text-gray-500">
                    {new Date(row.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-2 font-medium">{row.actor}</td>
                  <td className="px-4 py-2">{row.pair}</td>
                  <td className="px-4 py-2 font-mono text-xs">{row.field_name}</td>
                  <td className="px-4 py-2 text-xs text-gray-600">
                    {truncate(row.old_value)} → {truncate(row.new_value)}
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
