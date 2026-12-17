'use client';

import { useEffect, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4115';

export default function BackfillPage() {
  const [grouped, setGrouped] = useState<Record<string, any[]>>({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch(`${API_BASE}/api/admin/backfill`, { credentials: 'include' });
    const data = await res.json().catch(() => ({}));
    setGrouped(data.grouped || {});
  }

  useEffect(() => {
    load();
  }, []);

  async function runBackfill(sectionKey: string) {
    const res = await fetch(`${API_BASE}/api/admin/backfill/${encodeURIComponent(sectionKey)}`, {
      method: 'POST',
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    setStatusMsg(`${sectionKey}: updated ${data.updated ?? 0}, skipped ${data.skipped ?? 0}`);
    load();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 text-slate-100">
      <h1 className="text-xl font-semibold">Bulk Legacy Backfill</h1>
      {statusMsg && <div className="rounded-lg border border-teal-500/30 bg-teal-500/10 p-3 text-xs text-teal-300">{statusMsg}</div>}
      <div className="space-y-4">
        {Object.entries(grouped).map(([sectionKey, items]) => (
          <div key={sectionKey} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div>
              <div className="text-sm font-semibold">{sectionKey}</div>
              <div className="text-xs text-slate-400">{items.length} legacy entries</div>
            </div>
            <button
              type="button"
              onClick={() => runBackfill(sectionKey)}
              className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-500"
            >
              Create rich skeleton
            </button>
          </div>
        ))}
        {Object.keys(grouped).length === 0 && (
          <p className="text-xs text-slate-400">No legacy entries remaining.</p>
        )}
      </div>
    </div>
  );
}
