import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookieOptions, isHttpsRequest } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set({ ...getSessionCookieOptions(0, isHttpsRequest(request)), value: '' });
  return response;
}
