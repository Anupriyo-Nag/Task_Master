import { NextResponse } from 'next/server';
import { getSessionCookieOptions } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST() {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set({ ...getSessionCookieOptions(0), value: '' });
  return response;
}
