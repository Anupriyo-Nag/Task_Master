import type { CreateTaskInput, Task, UpdateTaskInput } from './types';

async function parseError(res: Response, fallback: string): Promise<string> {
  if (res.status === 401 && typeof window !== 'undefined') {
    window.location.href = '/login';
    return 'Session expired. Redirecting to sign in...';
  }
  try {
    const data = await res.json();
    if (typeof data?.error === 'string' && data.error) {
      return data.error;
    }
  } catch {
    // Ignore non-JSON error responses
  }
  return fallback;
}

export async function fetchTasks(): Promise<Task[]> {
  const res = await fetch('/api/tasks', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Failed to load tasks'));
  }
  return res.json();
}

export async function createTaskApi(input: CreateTaskInput): Promise<Task> {
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Failed to create task'));
  }
  return res.json();
}

export async function updateTaskApi(id: string, updates: UpdateTaskInput): Promise<Task> {
  const res = await fetch(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Failed to update task'));
  }
  return res.json();
}

export async function deleteTaskApi(id: string): Promise<void> {
  const res = await fetch(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Failed to delete task'));
  }
}
