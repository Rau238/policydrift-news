import { PostItem, MarketItem } from '../types/models';

export const DEFAULT_API_BASE_URL = 'https://api.newsfree365.live';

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

export async function fetchPosts(
  baseUrl: string,
  opts?: { category?: string; feed?: string; q?: string; limit?: number }
): Promise<PostItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const params = new URLSearchParams();
  if (opts?.category && opts.category !== 'All') params.set('category', opts.category);
  if (opts?.feed) params.set('feed', opts.feed);
  if (opts?.q && opts.q.trim()) params.set('q', opts.q.trim());
  params.set('limit', String(opts?.limit ?? 20));

  const res = await fetch(`${cleanBase}/api/posts?${params.toString()}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : data.posts ?? data.items ?? [];
}

export async function fetchPostDetail(baseUrl: string, slugOrId: string | number): Promise<PostItem | null> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const res = await fetch(`${cleanBase}/api/posts/${encodeURIComponent(String(slugOrId))}`);
  if (!res.ok) return null;
  const data = await res.json();
  return data.post ?? data ?? null;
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
