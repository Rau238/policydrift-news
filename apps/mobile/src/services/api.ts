import { PostItem, MarketItem } from '../types/models';

export const DEFAULT_API_BASE_URL = 'http://127.0.0.1:4001';

export function resolveMediaUrl(url: string | null | undefined, baseUrl: string): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return `${cleanBase}${cleanPath}`;
}

export function formatRelativeTime(iso?: string | null): string {
  if (!iso) return 'Just now';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function normalizePost(raw: any): PostItem {
  return {
    ...raw,
    imageUrl: raw.imageUrl ?? raw.image_url ?? null,
    publishedAt: raw.publishedAt ?? raw.published_at ?? null,
    readingTimeMinutes: raw.readingTimeMinutes ?? raw.reading_time_minutes ?? undefined,
    viewCount: raw.viewCount ?? raw.view_count ?? undefined,
    isBreaking: Boolean(raw.isBreaking ?? raw.is_breaking),
  };
}

export async function fetchPosts(
  baseUrl: string,
  opts?: { category?: string; feed?: string; q?: string; limit?: number }
): Promise<PostItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const parts: string[] = [];
  if (opts?.category && opts.category !== 'All') {
    parts.push(`category=${encodeURIComponent(opts.category)}`);
  }
  if (opts?.feed) {
    parts.push(`feed=${encodeURIComponent(opts.feed)}`);
  }
  if (opts?.q && opts.q.trim()) {
    parts.push(`q=${encodeURIComponent(opts.q.trim())}`);
  }
  parts.push(`limit=${encodeURIComponent(String(opts?.limit ?? 20))}`);

  const res = await fetch(`${cleanBase}/api/posts?${parts.join('&')}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const list = Array.isArray(data) ? data : data.posts ?? data.items ?? [];
  return list.map(normalizePost);
}

export async function fetchPostDetail(baseUrl: string, slugOrId: string | number): Promise<PostItem | null> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const res = await fetch(`${cleanBase}/api/posts/${encodeURIComponent(String(slugOrId))}`);
  if (!res.ok) return null;
  const data = await res.json();
  const raw = data.post ?? data ?? null;
  return raw ? normalizePost(raw) : null;
}

export async function checkApiHealth(baseUrl: string): Promise<boolean> {
  try {
    const cleanBase = baseUrl.replace(/\/+$/, '');
    const res = await fetch(`${cleanBase}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchMarkets(baseUrl: string): Promise<MarketItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const res = await fetch(`${cleanBase}/api/markets`);
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : data.items ?? data.markets ?? [];
}
