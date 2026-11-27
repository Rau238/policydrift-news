import { NextRequest } from 'next/server';
import { proxySportsStream } from '@newsfree365/ui/lib/next-proxy';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ path?: string[] }> | { path?: string[] } }
) {
  const { path = [] } = await Promise.resolve(context.params);
  return proxySportsStream(`/api/cricket/${path.join('/')}`, 'Cricket backend unavailable');
}
