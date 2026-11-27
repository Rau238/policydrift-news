import { NextRequest } from 'next/server';
import { proxyJsonCandidates } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function handlePollRoute(
  req: NextRequest,
  context: { params: Promise<{ path?: string[] }> | { path?: string[] } },
  cacheControl: string
) {
  const { path = [] } = await Promise.resolve(context.params);
  return proxyJsonCandidates(req, `/api/polls/${path.join('/')}${req.nextUrl.search}`, {
    forwardClientHeaders: true,
    cacheControl,
    fallbackBody: { success: false, error: 'Polls backend service unavailable' },
  });
}

export async function GET(req: NextRequest, context: { params: Promise<{ path?: string[] }> | { path?: string[] } }) {
  return handlePollRoute(req, context, 'public, s-maxage=10, stale-while-revalidate=30');
}

export async function POST(req: NextRequest, context: { params: Promise<{ path?: string[] }> | { path?: string[] } }) {
  return handlePollRoute(req, context, 'no-store');
}
