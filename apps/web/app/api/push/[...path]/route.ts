import { NextRequest } from 'next/server';
import { proxyPassthrough } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';

async function handleProxy(req: NextRequest, { params }: { params: { path: string[] } }) {
  return proxyPassthrough(req, `/api/push/${params.path.join('/')}${req.nextUrl.search}`, {
    errorMessage: 'Push service unavailable',
  });
}

export { handleProxy as GET, handleProxy as POST, handleProxy as DELETE, handleProxy as PUT };
