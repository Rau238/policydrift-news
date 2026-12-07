'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface SecurityEvent {
  id: number;
  event_date: string;
  event_type: string | null;
  fatalities: number;
  description: string | null;
}

export default function SecurityDevelopments({ countryCode }: { countryCode: string }) {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`/api/security/country/${encodeURIComponent(countryCode)}?days=30`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active) {
          const items = Array.isArray(data?.items) ? data.items : [];
          setEvents(items.slice(0, 3));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [countryCode]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-bold text-slate-900">Security Developments</h2>
        <Link href="/security" className="text-xs font-medium text-blue-600 hover:underline">
          View global feed →
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading security developments...</p>
      ) : events.length === 0 ? (
        <p className="text-sm text-slate-500">No recent security developments tracked.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {events.map((ev) => (
            <div key={ev.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-red-700">
                  {ev.event_type || 'Security Event'}
                </span>
                <span className="text-slate-500">
                  {String(ev.event_date).slice(0, 10)}
                  {ev.fatalities > 0 ? ` • ${ev.fatalities} fatalities` : ''}
                </span>
              </div>
              {ev.description && (
                <p className="text-xs text-slate-600 line-clamp-2">{ev.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
