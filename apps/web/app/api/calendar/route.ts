import { NextRequest } from 'next/server';
import { proxyJsonCandidates } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const qs = new URL(req.url).searchParams.toString();
  return proxyJsonCandidates(req, `/api/calendar${qs ? `?${qs}` : ''}`, {
    cacheControl: 'public, s-maxage=60, stale-while-revalidate=120',
    fallbackBody: {
      error: 'Could not reach NewsFree365 API calendar service',
      events: [],
      total: 0,
      summary: null,
    },
  });
}
