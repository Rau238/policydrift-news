import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'newsfree365-admin',
    url: process.env.NEXT_PUBLIC_ADMIN_URL || 'https://admin.newsfree365.live',
    timestamp: new Date().toISOString(),
  });
}
