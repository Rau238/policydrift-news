import React from 'react';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { SourceBadge } from '@/components/country/SourceBadge';
import { resolveCountryFromParam } from '../../../../lib/country/slug';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';

export default async function CountrySourcesPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code: rawCode } = await params;
  const resolved = await resolveCountryFromParam(rawCode, API_BASE);
  if (!resolved) {
    notFound();
  }
  if (!resolved.isCanonical) {
    permanentRedirect(`/country/${resolved.slug}/sources`);
  }
  const upper = resolved.code;

  let dossier: any = null;
  let error: string | null = null;
  try {
    const res = await fetch(`${API_BASE}/api/countries/${encodeURIComponent(upper)}/dossier`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    dossier = await res.json();
  } catch (err: any) {
    error = err?.message || 'Failed to load sources';
  }

  const allEntries: Array<any> = Object.values(dossier?.sections || {}).flat();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-slate-100">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Sources &amp; Citations — {resolved.name}</h1>
          <p className="text-sm text-slate-400">
            Verified data sources, confidence levels, and verification dates.
          </p>
        </div>
        <Link
          href={`/country/${resolved.slug}`}
          className="text-sm font-medium text-teal-400 hover:underline"
        >
          ← Back to Dossier
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {!error && allEntries.length === 0 && (
        <p className="text-sm text-slate-400">No data recorded for this country.</p>
      )}

      {!error && allEntries.length > 0 && (
        <div className="space-y-3">
          {allEntries.map((entry) => (
            <div key={entry.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-teal-400">
                {entry.section_key}
              </div>
              <SourceBadge
                sourceName={entry.source_name}
                sourceUrl={entry.source_url}
                confidence={entry.confidence}
                lastVerified={entry.last_verified}
              />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
