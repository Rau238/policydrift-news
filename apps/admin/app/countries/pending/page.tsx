'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '@/lib/api';

interface PendingUpdate {
  id: number;
  country_code: string;
  country_name?: string;
  field_name: string;
  old_value: string | null;
  new_value: string;
  source_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

export default function AdminCountriesPendingPage() {
  const [updates, setUpdates] = useState<PendingUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadPending = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`${API_BASE}/api/countries/pending?status=pending`);
      const data = await res.json();
      setUpdates(Array.isArray(data?.updates) ? data.updates : []);
    } catch {
      setUpdates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  const handleAction = async (id: number, action: 'approve' | 'reject') => {
    setBusyId(id);
    try {
      const res = await apiFetch(`${API_BASE}/api/countries/pending/${id}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewed_by: 'admin' }),
      });
      if (res.ok) {
        setUpdates((prev) => prev.filter((u) => u.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl p-6 space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold">Head of State Review Queue</h1>
        <p className="text-sm text-gray-500">
          Weekly Wikipedia diffs require manual approval before updating country profiles.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading pending updates...</p>
      ) : updates.length === 0 ? (
        <p className="text-sm text-gray-500">No pending updates in queue.</p>
      ) : (
        <div className="overflow-x-auto rounded border">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Field</th>
                <th className="px-4 py-3">Current Value</th>
                <th className="px-4 py-3">Proposed Value</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {updates.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium">
                    {u.country_name || u.country_code} ({u.country_code})
                  </td>
                  <td className="px-4 py-3">{u.field_name}</td>
                  <td className="px-4 py-3 text-gray-500">{u.old_value || '—'}</td>
                  <td className="px-4 py-3 font-medium text-emerald-700">{u.new_value}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleAction(u.id, 'approve')}
                      className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleAction(u.id, 'reject')}
                      className="rounded bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
