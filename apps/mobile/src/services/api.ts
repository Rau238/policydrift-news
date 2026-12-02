import { PostItem, MarketItem } from '../types/models';

export const DEFAULT_API_BASE_URL = 'http://127.0.0.1:4001';

async function fetchWithTimeout(url: string, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  const start = Date.now();
  try {
    const res = await fetch(url, { signal: controller.signal });
    console.log(`[API] ${res.status} (${Date.now() - start}ms) ${url}`);
    return res;
  } catch (err) {
    console.warn(`[API] ERR (${Date.now() - start}ms) ${url}`, err);
    throw err;
  } finally {
    clearTimeout(id);
  }
}

const CACHE_TTL_MS = 30_000;
const apiCache = new Map<string, { ts: number; data: unknown }>();

function getCached<T>(key: string): T | null {
  const entry = apiCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    apiCache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCached(key: string, data: unknown): void {
  if (Array.isArray(data) && data.length === 0) return;
  apiCache.set(key, { ts: Date.now(), data });
}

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
  opts?: { category?: string; feed?: string; q?: string; limit?: number; page?: number }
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
  if (opts?.page && opts.page > 1) {
    parts.push(`page=${encodeURIComponent(String(opts.page))}`);
  }

  const url = `${cleanBase}/api/posts?${parts.join('&')}`;
  const cached = getCached<PostItem[]>(url);
  if (cached) return cached;

  try {
    const res = await fetchWithTimeout(url, opts?.category ? 25000 : 20000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.posts ?? data.items ?? [];
    const normalized = list.map(normalizePost);
    setCached(url, normalized);
    return normalized;
  } catch (err) {
    if (opts?.category && opts.category !== 'All') {
      const fallbackUrl = `${cleanBase}/api/posts?limit=40`;
      const allCached =
        getCached<PostItem[]>(fallbackUrl) ??
        (await fetchPosts(baseUrl, { limit: 40 }).catch(() => []));
      const filtered = allCached.filter(
        (p) => p.category?.toLowerCase() === opts.category?.toLowerCase()
      );
      return filtered.length > 0 ? filtered : allCached;
    }
    throw err;
  }
}

export async function fetchPostDetail(baseUrl: string, slugOrId: string | number): Promise<PostItem | null> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const res = await fetchWithTimeout(`${cleanBase}/api/posts/${encodeURIComponent(String(slugOrId))}`, 4000);
  if (!res.ok) return null;
  const data = await res.json();
  const raw = data.post ?? data ?? null;
  return raw ? normalizePost(raw) : null;
}

export async function checkApiHealth(baseUrl: string): Promise<boolean> {
  try {
    const cleanBase = baseUrl.replace(/\/+$/, '');
    const res = await fetchWithTimeout(`${cleanBase}/health`, 2500);
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchMarkets(baseUrl: string): Promise<MarketItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/market-quotes`;
  const cached = getCached<MarketItem[]>(url);
  if (cached) return cached;
  try {
    let res = await fetchWithTimeout(url, 3000);
    if (!res.ok) {
      res = await fetchWithTimeout(`${cleanBase}/api/markets`, 3000);
    }
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.quotes ?? data.items ?? data.markets ?? [];
    setCached(url, list);
    return list;
  } catch {
    return [];
  }
}

export async function fetchTrendingIndia(baseUrl: string, limit = 20): Promise<PostItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/posts?category=India&limit=${limit}`;
  const cached = getCached<PostItem[]>(url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(url, 10000);
    if (!res.ok) return fetchTrendingPosts(baseUrl, limit);
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.posts ?? data.items ?? [];
    const normalized = list.map(normalizePost);
    if (normalized.length === 0) return fetchTrendingPosts(baseUrl, limit);
    setCached(url, normalized);
    return normalized;
  } catch {
    return fetchTrendingPosts(baseUrl, limit);
  }
}

export async function fetchPopularPosts(baseUrl: string, limit = 10): Promise<PostItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/news/popular?limit=${limit}`;
  const cached = getCached<PostItem[]>(url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(url, 2500);
    if (!res.ok) return fetchPosts(baseUrl, { limit });
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.posts ?? data.items ?? [];
    const normalized = list.map(normalizePost);
    setCached(url, normalized);
    return normalized;
  } catch {
    return fetchPosts(baseUrl, { limit }).catch(() => []);
  }
}

export async function fetchTrendingPosts(baseUrl: string, limit = 10): Promise<PostItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/news/trending?limit=${limit}`;
  const cached = getCached<PostItem[]>(url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(url, 4000);
    if (!res.ok) return fetchPosts(baseUrl, { limit });
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.posts ?? data.items ?? [];
    const normalized = list.map(normalizePost);
    setCached(url, normalized);
    return normalized;
  } catch {
    return [];
  }
}

export async function fetchTopPosts(baseUrl: string, limit = 10): Promise<PostItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/news/top?limit=${limit}`;
  const cached = getCached<PostItem[]>(url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(url, 4000);
    if (!res.ok) return fetchPosts(baseUrl, { limit });
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.posts ?? data.items ?? [];
    const normalized = list.map(normalizePost);
    setCached(url, normalized);
    return normalized;
  } catch {
    return [];
  }
}

export interface TrendSearchItem {
  title: string;
  traffic?: string;
  url?: string;
}

export interface GoogleTrendsIndiaBundle {
  last24h: TrendSearchItem[];
  last7d: TrendSearchItem[];
  last30d: TrendSearchItem[];
}

export async function fetchGoogleTrendsIndia(baseUrl: string): Promise<GoogleTrendsIndiaBundle> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/meta/trends?limit24h=14&limit7d=14&limit30d=14`;
  const cached = getCached<GoogleTrendsIndiaBundle>(url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(url, 10000);
    if (!res.ok) return { last24h: [], last7d: [], last30d: [] };
    const data = await res.json();
    const mapList = (arr: any): TrendSearchItem[] =>
      Array.isArray(arr)
        ? arr.map((x) => ({
            title: typeof x === 'string' ? x : x.title ?? x.query ?? x.keyword ?? '',
            traffic: x?.traffic ?? x?.formattedTraffic ?? x?.approxTraffic,
            url: x?.url ?? x?.exploreUrl,
          })).filter((x) => x.title)
        : [];
    const bundle: GoogleTrendsIndiaBundle = {
      last24h: mapList(data.trends24h ?? data.last24h ?? data.h24 ?? []),
      last7d: mapList(data.trends7d ?? data.last7d ?? data.d7 ?? []),
      last30d: mapList(data.trends30d ?? data.last30d ?? data.d30 ?? []),
    };
    if (bundle.last24h.length || bundle.last7d.length || bundle.last30d.length) {
      setCached(url, bundle);
    }
    return bundle;
  } catch {
    return { last24h: [], last7d: [], last30d: [] };
  }
}

export interface CalendarEvent {
  id: string;
  type: 'economy' | 'holiday' | 'commodity' | string;
  category: string;
  title: string;
  date: string;
  time?: string;
  country?: string;
  flag?: string;
  impact?: 'high' | 'medium' | 'low' | string;
  status?: string;
  countdown?: string;
  forecast?: string;
  previous?: string;
  actual?: string | null;
}

export async function fetchCalendarEvents(baseUrl: string): Promise<CalendarEvent[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/calendar`;
  const cached = getCached<CalendarEvent[]>(url);
  if (cached) return cached;
  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.events ?? data.items ?? [];
    setCached(url, list);
    return list;
  } catch {
    return [];
  }
}

export interface CategoryItem {
  id?: number;
  name: string;
  slug: string;
  count?: number;
}

export async function fetchCategories(baseUrl: string): Promise<CategoryItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/posts/categories`;
  const cached = getCached<CategoryItem[]>(url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(url, 5000);
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.categories ?? data.items ?? [];
    setCached(url, list);
    return list;
  } catch {
    return [];
  }
}

export async function fetchLatestNews(
  baseUrl: string,
  opts?: { page?: number; limit?: number; category?: string }
): Promise<PostItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const parts: string[] = [];
  if (opts?.category && opts.category !== 'All') {
    parts.push(`category=${encodeURIComponent(opts.category)}`);
  }
  parts.push(`limit=${encodeURIComponent(String(opts?.limit ?? 20))}`);
  if (opts?.page && opts.page > 1) {
    parts.push(`page=${encodeURIComponent(String(opts.page))}`);
  }
  const url = `${cleanBase}/api/news/latest?${parts.join('&')}`;
  const cached = getCached<PostItem[]>(url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(url, 8000);
    if (!res.ok) return fetchPosts(baseUrl, opts);
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.posts ?? data.items ?? [];
    const normalized = list.map(normalizePost);
    setCached(url, normalized);
    return normalized;
  } catch {
    return fetchPosts(baseUrl, opts).catch(() => []);
  }
}

export async function fetchEditorialNews(baseUrl: string, limit = 10): Promise<PostItem[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/news/editorial?limit=${limit}`;
  const cached = getCached<PostItem[]>(url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(url, 5000);
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.posts ?? data.items ?? [];
    const normalized = list.map(normalizePost);
    setCached(url, normalized);
    return normalized;
  } catch {
    return [];
  }
}

export async function trackArticleEvent(
  baseUrl: string,
  postId: string | number,
  eventType: 'view' | 'like' | 'share'
): Promise<boolean> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${cleanBase}/api/news/${encodeURIComponent(String(postId))}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface CricketMatchSummary {
  matchId: string | number;
  seriesName?: string;
  matchDesc?: string;
  matchFormat?: string;
  status?: string;
  state?: string;
  team1?: { name?: string; shortName?: string; score?: string };
  team2?: { name?: string; shortName?: string; score?: string };
  venue?: string;
}

export interface CricketOverview {
  live: CricketMatchSummary[];
  recent: CricketMatchSummary[];
  upcoming: CricketMatchSummary[];
}

export async function fetchCricketOverview(baseUrl: string): Promise<CricketOverview> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/cricket/overview`;
  const cached = getCached<CricketOverview>(url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(url, 6000);
    if (!res.ok) return { live: [], recent: [], upcoming: [] };
    const data = await res.json();
    const overview: CricketOverview = {
      live: Array.isArray(data?.live) ? data.live : [],
      recent: Array.isArray(data?.recent) ? data.recent : [],
      upcoming: Array.isArray(data?.upcoming) ? data.upcoming : [],
    };
    setCached(url, overview);
    return overview;
  } catch {
    return { live: [], recent: [], upcoming: [] };
  }
}

export async function fetchCricketRecent(baseUrl: string): Promise<CricketMatchSummary[]> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/cricket/recent`;
  const cached = getCached<CricketMatchSummary[]>(url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(url, 6000);
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.matches ?? data.items ?? [];
    setCached(url, list);
    return list;
  } catch {
    return [];
  }
}

export async function fetchCricketMatch(
  baseUrl: string,
  matchId: string | number
): Promise<any | null> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  try {
    const res = await fetchWithTimeout(`${cleanBase}/api/cricket/match/${encodeURIComponent(String(matchId))}`, 6000);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export interface PollOption {
  id: string | number;
  label: string;
  votes: number;
}

export interface ActivePoll {
  id: string | number;
  question: string;
  options: PollOption[];
  totalVotes?: number;
}

export async function fetchActivePoll(baseUrl: string): Promise<ActivePoll | null> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  try {
    const res = await fetchWithTimeout(`${cleanBase}/api/polls/active`, 4000);
    if (!res.ok) return null;
    const data = await res.json();
    return data?.poll ?? data ?? null;
  } catch {
    return null;
  }
}

export async function votePoll(
  baseUrl: string,
  pollId: string | number,
  optionId: string | number
): Promise<ActivePoll | null> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${cleanBase}/api/polls/${encodeURIComponent(String(pollId))}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ optionId }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.poll ?? data ?? null;
  } catch {
    return null;
  }
}

export async function subscribeNewsletter(
  baseUrl: string,
  email: string
): Promise<{ ok: boolean; message?: string }> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${cleanBase}/api/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, message: data?.message ?? data?.error };
  } catch {
    return { ok: false, message: 'Network error' };
  }
}
