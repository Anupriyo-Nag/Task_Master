import { NextRequest, NextResponse } from 'next/server';
import { createSessionToken, getSessionCookieOptions, isHttpsRequest } from '@/lib/session';
import { verifyUserCredentials } from '@/lib/userStore';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const user = await verifyUserCredentials(email, password);
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const token = await createSessionToken(user);
    const response = NextResponse.json({ user }, { status: 200 });
    response.cookies.set({ ...getSessionCookieOptions(undefined, isHttpsRequest(request)), value: token });
    return response;
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    console.error('POST /api/auth/login failed:', err);
    return NextResponse.json({ error: 'Failed to sign in' }, { status: 500 });
  }
}
