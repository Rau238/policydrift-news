'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

interface SecurityEvent {
  id: number;
  source: string;
  event_date: string;
  country_code: string | null;
  region: string | null;
  event_type: string | null;
  actor1: string | null;
  actor2: string | null;
  fatalities: number;
  description: string | null;
  source_url: string | null;
}

export default function SecurityPage() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState('30');
  const [region, setRegion] = useState('');
  const [eventType, setEventType] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/security/global?days=${encodeURIComponent(days)}&limit=100`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active) {
          setEvents(Array.isArray(data?.items) ? data.items : []);
        }
      })
      .catch(() => {
        if (active) setEvents([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [days]);

  const regions = useMemo(() => {
    return Array.from(new Set(events.map((e) => e.region).filter(Boolean) as string[])).sort();
  }, [events]);

  const eventTypes = useMemo(() => {
    return Array.from(new Set(events.map((e) => e.event_type).filter(Boolean) as string[])).sort();
  }, [events]);

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (region && e.region !== region) return false;
      if (eventType && e.event_type !== eventType) return false;
      return true;
    });
  }, [events, region, eventType]);

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Global Security Developments
        </h1>
        <p className="text-sm text-slate-600">
          Recent conflict, battle, explosion, and security incidents tracked globally.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <select
          value={days}
          onChange={(e) => setDays(e.target.value)}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="365">Last 365 days</option>
        </select>

        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
        >
          <option value="">All Regions</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
          className="border border-slate-300 rounded-md px-3 py-2 text-sm bg-white"
        >
          <option value="">All Event Types</option>
          {eventTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading security events...</div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500 bg-white rounded-xl border border-slate-200">
          No security developments recorded for this period.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((ev) => (
            <article
              key={ev.id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                    {ev.event_type || 'Security Event'}
                  </span>
                  {ev.country_code && (
                    <Link
                      href={`/country/${ev.country_code}`}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      {ev.country_code}
                    </Link>
                  )}
                  {ev.region && <span className="text-xs text-slate-500">• {ev.region}</span>}
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-3">
                  <span>{String(ev.event_date).slice(0, 10)}</span>
                  {ev.fatalities > 0 && (
                    <span className="font-semibold text-red-600">
                      {ev.fatalities} fatalities
                    </span>
                  )}
                </div>
              </div>
              {(ev.actor1 || ev.actor2) && (
                <div className="text-xs font-medium text-slate-700">
                  {[ev.actor1, ev.actor2].filter(Boolean).join(' vs ')}
                </div>
              )}
              {ev.description && <p className="text-sm text-slate-700">{ev.description}</p>}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
