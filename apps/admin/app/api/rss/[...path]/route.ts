import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getAdminMasterSecret, isAdminRequestAuthed } from '@/lib/admin-auth';
import { proxyPassthrough } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function handleRssProxy(req: NextRequest, { params }: { params: { path?: string[] } }) {
  const isAuthed = isAdminRequestAuthed(req, cookies());

  if (req.method !== 'GET' && !isAuthed) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized. Admin credentials required.' },
      { status: 401 }
    );
  }

  const subPath = (params?.path ?? []).join('/');
  const backendPath = `/api/rss${subPath ? `/${subPath}` : ''}${req.nextUrl.search}`;
  return proxyPassthrough(req, backendPath, {
    errorMessage: 'Backend unreachable for RSS proxy.',
    extraHeaders: isAuthed ? { 'x-admin-secret': getAdminMasterSecret() } : undefined,
  });
}

export {
  handleRssProxy as GET,
  handleRssProxy as POST,
  handleRssProxy as PUT,
  handleRssProxy as DELETE,
  handleRssProxy as PATCH,
};
