import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getAdminMasterSecret, isAdminRequestAuthed } from '@/lib/admin-auth';
import { proxyPassthrough } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function handleBackendProxy(req: NextRequest, { params }: { params: { path: string[] } }) {
  if (!isAdminRequestAuthed(req, cookies())) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized. Please log in at /login or provide x-admin-secret header.' },
      { status: 401 }
    );
  }

  const subPath = (params.path ?? []).join('/');
  return proxyPassthrough(req, `/api/${subPath}${req.nextUrl.search}`, {
    errorMessage: 'Backend unreachable for admin backend proxy.',
    extraHeaders: {
      'x-admin-secret': getAdminMasterSecret(),
      'content-type': req.headers.get('content-type') || 'application/json',
    },
  });
}

export {
  handleBackendProxy as GET,
  handleBackendProxy as POST,
  handleBackendProxy as PUT,
  handleBackendProxy as DELETE,
  handleBackendProxy as PATCH,
};
