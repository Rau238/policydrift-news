import { NextRequest } from 'next/server';
import { proxyJsonCandidates } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  return proxyJsonCandidates(req, `/api/news${req.nextUrl.search}`, {
    cacheControl: 'public, max-age=15, stale-while-revalidate=60',
    fallbackBody: { posts: [], total: 0, error: 'Failed to fetch news from backend' },
  });
}
