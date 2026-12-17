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
  const [error, setError] = useState<string | null>(null);
  const [editingRow, setEditingRow] = useState<AuditRow | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [sortKey, setSortKey] = useState<'created_at' | 'actor' | 'pair' | 'field_name'>('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const toggleSort = (key: 'created_at' | 'actor' | 'pair' | 'field_name') => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'created_at' ? 'desc' : 'asc');
    }
  };

  const sortedLogs = [...logs].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'created_at') {
      return (new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) * dir;
    }
    return String(a[sortKey] || '').localeCompare(String(b[sortKey] || '')) * dir;
  });

  const loadAudit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (pair.trim()) qs.set('pair', pair.trim().toUpperCase());
      if (actor.trim()) qs.set('actor', actor.trim());
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);

      const res = await apiFetch(`${API_BASE}/api/relationships/audit?${qs.toString()}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || errData?.message || `Failed to load audit logs (${res.status})`);
      }
      const data = await res.json();
      setLogs(Array.isArray(data?.logs) ? data.logs : []);
    } catch (err: any) {
      setLogs([]);
      setError(err?.message || 'Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, [pair, actor, from, to]);

  const handleShowAll = () => {
    setPair('');
    setActor('');
    setFrom('');
    setTo('');
  };

  const openEdit = (row: AuditRow) => {
    setEditingRow(row);
    setEditValue(row.new_value ?? '');
    setEditError(null);
  };

  const handleSaveEdit = async () => {
    if (!editingRow) return;
    setEditError(null);

    const trimmed = editValue.trim();
    if (!trimmed) {
      setEditError('Value cannot be empty.');
      return;
    }

    if (editingRow.field_name.includes('key_number') || editingRow.field_name.endsWith('_count') || editingRow.field_name.endsWith('_pct')) {
      const num = Number(trimmed);
      if (Number.isNaN(num)) {
        setEditError(`Invalid number for "${editingRow.field_name}". Please enter a valid numeric value.`);
        return;
      }
    }

    setSaving(true);
    try {
      const res = await apiFetch(`${API_BASE}/api/relationships/audit/${editingRow.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ new_value: trimmed }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || errData?.message || `Failed to update entry (${res.status})`);
      }
      setEditingRow(null);
      await loadAudit();
    } catch (err: any) {
      setEditError(err?.message || 'Failed to update audit entry.');
    } finally {
      setSaving(false);
    }
  };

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
        <button
          type="button"
          onClick={handleShowAll}
          className="rounded border bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
        >
          Show All
        </button>
      </div>

      {error && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('created_at')} className="font-semibold hover:text-gray-900">
                  Timestamp {sortKey === 'created_at' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                </button>
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('actor')} className="font-semibold hover:text-gray-900">
                  Actor {sortKey === 'actor' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                </button>
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('pair')} className="font-semibold hover:text-gray-900">
                  Pair {sortKey === 'pair' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                </button>
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => toggleSort('field_name')} className="font-semibold hover:text-gray-900">
                  Field {sortKey === 'field_name' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                </button>
              </th>
              <th className="px-4 py-3">Old → New</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                  Loading audit logs...
                </td>
              </tr>
            ) : sortedLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                  No audit entries found.
                </td>
              </tr>
            ) : (
              sortedLogs.map((row) => (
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
                  <td className="px-4 py-2">
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      className="rounded border px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold">Edit Audit Entry #{editingRow.id}</h2>
            <div className="text-xs text-gray-500 space-y-1">
              <div>Pair: <span className="font-semibold text-gray-800">{editingRow.pair}</span></div>
              <div>Field: <span className="font-mono text-gray-800">{editingRow.field_name}</span></div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">New Value</label>
              <textarea
                rows={4}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="w-full rounded border px-3 py-2 text-sm"
              />
            </div>
            {editError && (
              <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                {editError}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                disabled={saving}
                className="rounded border px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={saving}
                className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
