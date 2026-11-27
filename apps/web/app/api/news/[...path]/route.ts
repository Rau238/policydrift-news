import { NextRequest } from 'next/server';
import { proxyJsonCandidates } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest, { params }: { params: { path?: string[] } }) {
  const subPath = (params?.path ?? []).join('/');
  return proxyJsonCandidates(req, `/api/news/${subPath}${req.nextUrl.search}`, {
    cacheControl: 'public, max-age=15, stale-while-revalidate=60',
    fallbackBody: { error: 'Failed to fetch article from backend' },
  });
}
