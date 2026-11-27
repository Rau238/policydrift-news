import { NextRequest } from 'next/server';
import { proxyJsonCandidates } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  return proxyJsonCandidates(req, '/api/market-quotes', {
    cacheControl: 'no-store, max-age=0',
    fallbackBody: { error: 'Could not reach NewsFree365 API' },
  });
}
