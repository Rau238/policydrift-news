import { NextRequest } from 'next/server';
import { proxyJsonCandidates } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  return proxyJsonCandidates(req, `/api/polls/active${req.nextUrl.search}`, {
    forwardClientHeaders: true,
    cacheControl: 'public, s-maxage=10, stale-while-revalidate=30',
    fallbackBody: { success: false, error: 'Polls backend service unavailable' },
  });
}
