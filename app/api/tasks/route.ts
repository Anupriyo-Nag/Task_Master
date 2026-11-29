import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/serverAuth';
import { createTask, getTasks } from '@/lib/taskStore';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const tasks = await getTasks(session.userId);
    return NextResponse.json(tasks, { status: 200 });
  } catch (err) {
    console.error('GET /api/tasks failed:', err);
    return NextResponse.json({ error: 'Failed to load tasks' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const category = typeof body?.category === 'string' ? body.category.trim() : '';

    if (!text) {
      return NextResponse.json({ error: 'Task text is required' }, { status: 400 });
    }
    if (!category) {
      return NextResponse.json({ error: 'Category is required' }, { status: 400 });
    }

    const task = await createTask(session.userId, {
      text,
      category,
      completed: typeof body?.completed === 'boolean' ? body.completed : false,
      saved: typeof body?.saved === 'boolean' ? body.saved : false,
    });

    return NextResponse.json(task, { status: 201 });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    console.error('POST /api/tasks failed:', err);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}
