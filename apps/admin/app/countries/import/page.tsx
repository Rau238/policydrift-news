'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AdminSidebar } from '@/app/_components/AdminSidebar';
import { ArrowLeft, Upload, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

export default function AdminCountriesImportPage() {
  const [csvText, setCsvText] = useState('');
  const [preview, setPreview] = useState<string[][]>([]);
  const [result, setResult] = useState<{ created: number; updated: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      setCsvText(text);
      const rows = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 11)
        .map((l) => l.split(',').map((c) => c.trim()));
      setPreview(rows);
      setResult(null);
      setError(null);
    };
    reader.readAsText(file);
  }

  async function handleCommit() {
    if (!csvText.trim()) return;
    setUploading(true);
    setError(null);
    setResult(null);
    try {
      const res = await apiFetch(`${API_BASE}/api/countries/import-csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ csv: csvText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center gap-3">
            <Link
              href="/countries"
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white">Import Countries CSV</h1>
              <p className="text-xs text-slate-400">
                Required columns: <code className="text-teal-300">code, name_en</code>. Optional: <code className="text-slate-300">code_alpha2, region, subregion, flag_url</code>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-700 bg-slate-950 p-8 hover:border-teal-500">
              <Upload className="mb-2 text-teal-400" size={28} />
              <span className="text-sm font-medium text-white">Select CSV file to preview</span>
              <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
            </label>

            {preview.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-white">Preview (first {preview.length - 1} rows)</h2>
                <div className="overflow-x-auto rounded-lg border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400">
                      <tr>
                        {preview[0].map((h, i) => (
                          <th key={i} className="px-3 py-2">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {preview.slice(1).map((row, idx) => (
                        <tr key={idx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3 py-2 text-slate-300">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleCommit}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-500 disabled:opacity-50"
                >
                  {uploading ? 'Importing...' : 'Commit Import'}
                </button>
              </div>
            )}

            {result && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                <CheckCircle2 size={18} />
                Imported {result.total} countries ({result.created} created, {result.updated} updated).
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
                {error}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
