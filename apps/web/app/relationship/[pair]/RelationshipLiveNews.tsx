'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export interface RelationshipNewsItem {
  id: number | string;
  title: string;
  slug?: string;
  url?: string;
  published_at?: string;
  source_name?: string;
  isNew?: boolean;
}

export function RelationshipLiveNews({
  pair,
  initialNews,
}: {
  pair: string;
  initialNews: RelationshipNewsItem[];
}) {
  const [items, setItems] = useState<RelationshipNewsItem[]>(initialNews || []);

  useEffect(() => {
    const win = window as any;
    if (!win?.io) return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4050';
    const socket = win.io(apiUrl, { transports: ['websocket', 'polling'] });
    const room = `rel:${pair}`;
    socket.emit('join', room);
    socket.on('relationship:news', (article: RelationshipNewsItem) => {
      if (!article?.title) return;
      setItems((prev) => [{ ...article, isNew: true }, ...prev].slice(0, 15));
    });
    return () => {
      socket.emit('leave', room);
      socket.disconnect();
    };
  }, [pair]);

  if (!items.length) {
    return (
      <p className="italic text-sm text-slate-400">
        No recent news for this pair.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
      {items.map((n) => (
        <li key={n.id} className="py-3 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              {n.isNew && (
                <span className="rounded bg-teal-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  NEW
                </span>
              )}
              <Link
                href={n.slug ? `/news/${n.slug}` : n.url || '#'}
                className="text-sm font-medium text-slate-900 hover:text-teal-600 dark:text-white dark:hover:text-teal-400"
              >
                {n.title}
              </Link>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {n.source_name || 'NewsFree365'}
              {n.published_at ? ` • ${new Date(n.published_at).toLocaleDateString()}` : ''}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
