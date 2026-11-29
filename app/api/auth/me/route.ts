import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }
  return NextResponse.json(
    { user: { id: session.userId, name: session.name, email: session.email } },
    { status: 200 }
  );
}
