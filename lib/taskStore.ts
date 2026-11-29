import { randomUUID } from 'crypto';
import { JsonFileStore } from './jsonFileStore';
import type { CreateTaskInput, Task, UpdateTaskInput } from './types';

const taskStore = new JsonFileStore<Task>('tasks.json');

export async function getTasks(userId: string): Promise<Task[]> {
  const tasks = await taskStore.readAll();
  return tasks.filter((t) => t.userId === userId);
}

export async function createTask(userId: string, input: CreateTaskInput): Promise<Task> {
  return taskStore.mutate((tasks) => {
    const task: Task = {
      id: randomUUID(),
      userId,
      text: input.text.trim(),
      category: input.category.trim(),
      completed: Boolean(input.completed),
      saved: Boolean(input.saved),
      createdAt: new Date().toISOString(),
    };
    return {
      items: [...tasks, task],
      result: task,
      changed: true,
    };
  });
}

export async function updateTask(
  userId: string,
  id: string,
  updates: UpdateTaskInput
): Promise<Task | null> {
  return taskStore.mutate((tasks) => {
    const index = tasks.findIndex((t) => t.id === id && t.userId === userId);
    if (index === -1) {
      return { items: tasks, result: null, changed: false };
    }

    const current = tasks[index];
    const updated: Task = {
      ...current,
      ...(updates.text !== undefined ? { text: updates.text.trim() } : {}),
      ...(updates.category !== undefined ? { category: updates.category.trim() } : {}),
      ...(updates.completed !== undefined ? { completed: updates.completed } : {}),
      ...(updates.saved !== undefined ? { saved: updates.saved } : {}),
    };

    const next = [...tasks];
    next[index] = updated;
    return { items: next, result: updated, changed: true };
  });
}

export async function deleteTask(userId: string, id: string): Promise<boolean> {
  return taskStore.mutate((tasks) => {
    const filtered = tasks.filter((t) => !(t.id === id && t.userId === userId));
    if (filtered.length === tasks.length) {
      return { items: tasks, result: false, changed: false };
    }
    return { items: filtered, result: true, changed: true };
  });
}
