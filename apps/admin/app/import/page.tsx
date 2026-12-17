'use client';

import { useState } from 'react';
import { validateDescription } from '@/lib/country/description-validator';

export default function CsvImportPage() {
  const [csvText, setCsvText] = useState('');
  const [validCount, setValidCount] = useState(0);
  const [invalidRows, setInvalidRows] = useState<Array<{ row: number; errors: string[] }>>([]);

  function handleValidate() {
    const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return;
    const headers = lines[0].split(',').map((h) => h.trim());
    let ok = 0;
    const bad: Array<{ row: number; errors: string[] }> = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',');
      const obj: Record<string, unknown> = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx]?.trim() ?? '';
      });
      const res = validateDescription(obj);
      if (res.ok) ok++;
      else bad.push({ row: i + 1, errors: res.errors });
    }
    setValidCount(ok);
    setInvalidRows(bad);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-6 text-slate-100">
      <h1 className="text-xl font-semibold">Rich Description CSV Import</h1>
      <textarea
        rows={8}
        value={csvText}
        onChange={(e) => setCsvText(e.target.value)}
        placeholder="Paste CSV with header row (headline,summary,body,why_it_matters,...)"
        className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
      />
      <button
        type="button"
        onClick={handleValidate}
        className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-500"
      >
        Validate CSV Rows
      </button>
      <div className="text-xs text-slate-300">
        Valid: <span className="text-teal-400">{validCount}</span> | Invalid:{' '}
        <span className="text-rose-400">{invalidRows.length}</span>
      </div>
    </div>
  );
}
