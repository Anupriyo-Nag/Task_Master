"use client";
import { useState, useEffect } from 'react';
import { Bookmark, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import type { Task } from '@/lib/types';
import { deleteTaskApi, fetchTasks, updateTaskApi } from '@/lib/tasksApi';

export default function SavedPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSavedTasks() {
      try {
        setError(null);
        const data = await fetchTasks();
        if (active) {
          setTasks(data);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load saved tasks');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadSavedTasks();
    return () => {
      active = false;
    };
  }, []);

  const toggleComplete = async (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    const nextCompleted = !target.completed;
    setError(null);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t)));

    try {
      const updated = await updateTaskApi(id, { completed: nextCompleted });
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.id === id ? target : t)));
      setError(err instanceof Error ? err.message : 'Failed to update task');
    }
  };

  const unsaveTask = async (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    setError(null);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, saved: false } : t)));

    try {
      const updated = await updateTaskApi(id, { saved: false });
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.id === id ? target : t)));
      setError(err instanceof Error ? err.message : 'Failed to update task');
    }
  };

  const deleteTask = async (id: string) => {
    const previousTasks = tasks;
    setError(null);
    setTasks((prev) => prev.filter((t) => t.id !== id));

    try {
      await deleteTaskApi(id);
    } catch (err) {
      setTasks(previousTasks);
      setError(err instanceof Error ? err.message : 'Failed to delete task');
    }
  };

  const savedTasks = tasks.filter(t => t.saved);

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="flex items-center gap-3 mb-8">
        <Bookmark size={32} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 8px rgba(6,182,212,0.7))' }} />
        <h1 className="text-3xl font-bold text-white">Saved Tasks</h1>
      </div>

      <div className="glass-card p-6">
        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 text-sm flex items-center justify-between gap-4">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-xs text-red-200 hover:text-white underline"
            >
              Dismiss
            </button>
          </div>
        )}
        {isLoading ? (
          <div className="text-center py-16 text-slate-500">Loading saved tasks...</div>
        ) : savedTasks.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            You haven&apos;t bookmarked any tasks yet. Head over to the dashboard to save important items!
          </div>
        ) : (
          <div className="space-y-4">
            {savedTasks.map(task => (
              <div
                key={task.id}
                className="flex items-center justify-between p-4 rounded-lg border border-white/8 transition-all duration-200 hover:border-cyan-500/25"
                style={{ background: 'rgba(255,255,255,0.04)' }}
              >
                <div className="flex items-center gap-4 flex-grow cursor-pointer" onClick={() => toggleComplete(task.id)}>
                  <button type="button" className={task.completed ? 'text-cyan-500' : 'text-slate-600 hover:text-cyan-400'}>
                    {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                  </button>
                  <div>
                    <p className={`font-medium ${task.completed ? 'text-slate-600 line-through' : 'text-slate-200'}`}>{task.text}</p>
                    <p className="text-xs text-cyan-600 mt-1 font-semibold uppercase tracking-wider">{task.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => unsaveTask(task.id)}
                    title="Remove from saved"
                    className="p-2 rounded-md text-cyan-400 hover:text-slate-300 transition-all duration-200"
                    style={{ background: 'rgba(6,182,212,0.15)' }}
                  >
                    <Bookmark size={18} className="fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    title="Delete task"
                    className="p-2 text-slate-600 hover:text-red-400 rounded-md transition-all duration-200 hover:bg-red-500/10"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
