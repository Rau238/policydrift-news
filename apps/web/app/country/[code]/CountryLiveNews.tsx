'use client';

import { useEffect, useState } from 'react';

export interface CountryNewsItem {
  id: number | string;
  title: string;
  url?: string;
  published_at?: string;
  source?: string;
}

function formatPublishedDate(value?: string): string {
  if (!value) return 'Unknown date';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function CountryLiveNews({
  code,
  initialNews = [],
}: {
  code?: string;
  initialNews?: CountryNewsItem[];
}) {
  const [news, setNews] = useState<CountryNewsItem[]>(
    Array.isArray(initialNews) ? initialNews : []
  );

  useEffect(() => {
    setNews(Array.isArray(initialNews) ? initialNews : []);
  }, [initialNews]);

  useEffect(() => {
    if (!code) return;
    // Optional Socket.IO live update if a global socket client is attached
    const win = window as unknown as {
      io?: (url?: string) => {
        emit: (ev: string, data: unknown) => void;
        on: (ev: string, cb: (item: CountryNewsItem) => void) => void;
        disconnect: () => void;
      };
    };
    if (typeof win.io !== 'function') return;

    const socket = win.io();
    socket.emit('join', `country:${code}`);
    socket.on('country:news', (item: CountryNewsItem) => {
      if (!item || !item.title) return;
      setNews((prev) => [item, ...prev.filter((n) => n.id !== item.id)].slice(0, 10));
    });

    return () => {
      socket.disconnect();
    };
  }, [code]);

  if (news.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-500">
        Data to be supplemented
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
      {news.map((item) => (
        <li key={item.id} className="p-4 hover:bg-gray-50 transition-colors">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            {item.url ? (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-gray-900 hover:text-blue-600"
              >
                {item.title}
              </a>
            ) : (
              <span className="text-sm font-semibold text-gray-900">{item.title}</span>
            )}
            <span className="shrink-0 text-xs text-gray-500">
              {formatPublishedDate(item.published_at)}
            </span>
          </div>
          {item.source && (
            <p className="mt-1 text-xs font-medium text-gray-500">{item.source}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
