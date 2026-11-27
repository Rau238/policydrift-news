import { NextRequest } from 'next/server';
import { proxyJsonCandidates } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const qs = sp.toString();
  return proxyJsonCandidates(req, `/api/posts${qs ? `?${qs}` : ''}`, {
    cacheControl: 'public, max-age=15, stale-while-revalidate=60',
    fallbackBody: {
      posts: [],
      total: 0,
      page: Number(sp.get('page') || 1),
      limit: Number(sp.get('limit') || 16),
      error: 'Could not reach NewsFree365 API',
    },
  });
}
