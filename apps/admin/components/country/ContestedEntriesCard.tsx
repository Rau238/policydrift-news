'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ContestedCountryCount {
  country_code: string;
  count: number;
}

interface ContestedEntryItem {
  id: number;
  country_code: string;
  section_key: string;
  headline: string;
  contradicting_count: number;
  updated_at: string;
}

export function ContestedEntriesCard() {
  const [byCountry, setByCountry] = useState<ContestedCountryCount[]>([]);
  const [topEntries, setTopEntries] = useState<ContestedEntryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/sections/contested', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setByCountry(Array.isArray(data.byCountry) ? data.byCountry : []);
        setTopEntries(Array.isArray(data.topEntries) ? data.topEntries : []);
        setTotal(Number(data.total || 0));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Card className="border-amber-500/30 bg-slate-900/70">
      <CardHeader className="pb-3">
        <CardTitle className="text-base text-amber-300">
          Contested entries ({total})
        </CardTitle>
        <CardDescription className="text-xs text-slate-400">
          Entries with contradicting sources across countries (top 20).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-xs">
        {loading ? (
          <div className="text-slate-400">Loading contested entries...</div>
        ) : total === 0 ? (
          <div className="text-slate-500">No contested entries found.</div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {byCountry.map((c) => (
                <Link
                  key={c.country_code}
                  href={`/countries/${c.country_code}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
                >
                  <span>{c.country_code}</span>
                  <span className="text-amber-400">{c.count}</span>
                </Link>
              ))}
            </div>
            <ul className="max-h-64 space-y-1.5 overflow-y-auto">
              {topEntries.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-200">{item.headline}</div>
                    <div className="text-[11px] text-slate-400">
                      {item.country_code} · {item.section_key}
                    </div>
                  </div>
                  <Link
                    href={`/countries/${item.country_code}/edit`}
                    className="shrink-0 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20"
                  >
                    {item.contradicting_count} {item.contradicting_count === 1 ? 'source' : 'sources'}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
