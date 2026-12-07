import { NextRequest, NextResponse } from 'next/server';

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 30;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || entry.resetAt <= now) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    '127.0.0.1';

  if (isRateLimited(ip)) {
    return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    console.error('[client-error]', {
      message: typeof body?.message === 'string' ? body.message.slice(0, 500) : 'Unknown',
      url: typeof body?.url === 'string' ? body.url.slice(0, 500) : undefined,
      requestId: typeof body?.requestId === 'string' ? body.requestId : undefined,
      stack: typeof body?.stack === 'string' ? body.stack.slice(0, 2000) : undefined,
    });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
