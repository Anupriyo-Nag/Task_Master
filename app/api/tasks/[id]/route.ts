import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/serverAuth';
import { deleteTask, updateTask } from '@/lib/taskStore';
import type { UpdateTaskInput } from '@/lib/types';

export const dynamic = 'force-dynamic';

type RouteContext = {
  params: { id: string };
};

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updates: UpdateTaskInput = {};

    if (body?.text !== undefined) {
      if (typeof body.text !== 'string' || !body.text.trim()) {
        return NextResponse.json({ error: 'Task text must be a non-empty string' }, { status: 400 });
      }
      updates.text = body.text.trim();
    }

    if (body?.category !== undefined) {
      if (typeof body.category !== 'string' || !body.category.trim()) {
        return NextResponse.json({ error: 'Category must be a non-empty string' }, { status: 400 });
      }
      updates.category = body.category.trim();
    }

    if (body?.completed !== undefined) {
      if (typeof body.completed !== 'boolean') {
        return NextResponse.json({ error: 'completed must be a boolean' }, { status: 400 });
      }
      updates.completed = body.completed;
    }

    if (body?.saved !== undefined) {
      if (typeof body.saved !== 'boolean') {
        return NextResponse.json({ error: 'saved must be a boolean' }, { status: 400 });
      }
      updates.saved = body.saved;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid update fields provided' }, { status: 400 });
    }

    const updated = await updateTask(session.userId, params.id, updates);
    if (!updated) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json(updated, { status: 200 });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    console.error(`PATCH /api/tasks/${params.id} failed:`, err);
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const removed = await deleteTask(session.userId, params.id);
    if (!removed) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id: params.id }, { status: 200 });
  } catch (err) {
    console.error(`DELETE /api/tasks/${params.id} failed:`, err);
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
  }
}
