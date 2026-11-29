"use client";

import { useState, useEffect } from 'react';
import { Plus, Trash2, Bookmark, CheckCircle2, Circle } from 'lucide-react';
import type { Task } from '@/lib/types';
import { createTaskApi, deleteTaskApi, fetchTasks, updateTaskApi } from '@/lib/tasksApi';

const CATEGORIES = ['College Assignments', 'Shopping Lists', 'Weekend Plans', 'Work Tasks'];
const LEGACY_STORAGE_KEY = 'taskmaster-data';

type LegacyTask = {
    text?: unknown;
    category?: unknown;
    completed?: unknown;
    saved?: unknown;
};

async function migrateLegacyTasks(): Promise<Task[]> {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];

    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || parsed.length === 0) {
            localStorage.removeItem(LEGACY_STORAGE_KEY);
            return [];
        }

        const migrated: Task[] = [];
        for (const item of parsed as LegacyTask[]) {
            if (typeof item?.text === 'string' && item.text.trim() && typeof item?.category === 'string' && item.category.trim()) {
                const created = await createTaskApi({
                    text: item.text,
                    category: item.category,
                    completed: Boolean(item.completed),
                    saved: Boolean(item.saved),
                });
                migrated.push(created);
            }
        }
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        return migrated;
    } catch {
        return [];
    }
}

export default function TaskManager() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [newTask, setNewTask] = useState('');
    const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;

        async function loadTasks() {
            try {
                setError(null);
                let data = await fetchTasks();
                if (data.length === 0) {
                    const migrated = await migrateLegacyTasks();
                    if (migrated.length > 0) {
                        data = migrated;
                    }
                }
                if (active) {
                    setTasks(data);
                }
            } catch (err) {
                if (active) {
                    setError(err instanceof Error ? err.message : 'Failed to load tasks from server');
                }
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        }

        loadTasks();
        return () => {
            active = false;
        };
    }, []);

    const addTask = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = newTask.trim();
        if (!trimmed || isSubmitting) return;

        setIsSubmitting(true);
        setError(null);
        try {
            const created = await createTaskApi({
                text: trimmed,
                category: activeCategory,
                completed: false,
                saved: false,
            });
            setTasks((prev) => [...prev, created]);
            setNewTask('');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create task');
        } finally {
            setIsSubmitting(false);
        }
    };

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

    const toggleSave = async (id: string) => {
        const target = tasks.find((t) => t.id === id);
        if (!target) return;

        const nextSaved = !target.saved;
        setError(null);
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, saved: nextSaved } : t)));

        try {
            const updated = await updateTaskApi(id, { saved: nextSaved });
            setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
        } catch (err) {
            setTasks((prev) => prev.map((t) => (t.id === id ? target : t)));
            setError(err instanceof Error ? err.message : 'Failed to save task');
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

    const filteredTasks = tasks.filter(t => t.category === activeCategory);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-20">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Category Sidebar */}
                <div className="lg:col-span-1 glass-card p-6 h-fit">
                    <h2 className="text-lg font-bold text-cyan-400 mb-4 tracking-wide uppercase text-sm">Categories</h2>
                    <div className="flex flex-col gap-2">
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setActiveCategory(cat)}
                                className={`text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${activeCategory === cat
                                    ? 'text-cyan-300 border border-cyan-500/40'
                                    : 'text-slate-400 hover:text-cyan-400 border border-transparent hover:border-cyan-500/20'
                                    }`}
                                style={activeCategory === cat
                                    ? { background: 'rgba(6,182,212,0.1)', boxShadow: '0 0 12px rgba(6,182,212,0.1) inset' }
                                    : { background: 'transparent' }
                                }
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Task Panel */}
                <div className="lg:col-span-3">
                    <div className="glass-card p-6">
                        <h2 className="text-2xl font-bold text-white mb-6">{activeCategory}</h2>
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
                        <form onSubmit={addTask} className="flex gap-3 mb-8">
                            <input
                                type="text"
                                placeholder={`Add a new task to ${activeCategory}...`}
                                value={newTask}
                                onChange={(e) => setNewTask(e.target.value)}
                                disabled={isSubmitting}
                                className="input-glass flex-grow px-4 py-3 rounded-lg disabled:opacity-60"
                            />
                            <button
                                type="submit"
                                disabled={isSubmitting || !newTask.trim()}
                                className="text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 border border-cyan-500/50 hover:border-cyan-400 disabled:opacity-50 disabled:hover:translate-y-0"
                                style={{ background: 'linear-gradient(135deg, #0891b2, #06b6d4)', boxShadow: '0 0 15px rgba(6,182,212,0.35)' }}>
                                <Plus size={20} /> {isSubmitting ? 'Adding...' : 'Add'}
                            </button>
                        </form>

                        <div className="space-y-3">
                            {isLoading ? (
                                <div className="text-center py-12 text-slate-500">Loading tasks...</div>
                            ) : filteredTasks.length === 0 ? (
                                <div className="text-center py-12 text-slate-500">No tasks here yet. Add one above!</div>
                            ) : (
                                filteredTasks.map(task => (
                                    <div
                                        key={task.id}
                                        className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 ${task.completed
                                            ? 'border-white/5'
                                            : 'border-white/8 hover:border-cyan-500/30'
                                            }`}
                                        style={task.completed
                                            ? { background: 'rgba(255,255,255,0.02)' }
                                            : { background: 'rgba(255,255,255,0.04)', transition: 'all 0.2s ease' }
                                        }
                                        onMouseEnter={e => { if (!task.completed) (e.currentTarget as HTMLElement).style.boxShadow = '0 0 15px rgba(6,182,212,0.08) inset'; }}
                                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                                    >
                                        <div className="flex items-center gap-4 flex-grow cursor-pointer" onClick={() => toggleComplete(task.id)}>
                                            <button type="button" className={`focus:outline-none transition-colors ${task.completed ? 'text-cyan-500' : 'text-slate-600 hover:text-cyan-400'}`}>
                                                {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                                            </button>
                                            <span className={`text-base transition-colors ${task.completed ? 'text-slate-600 line-through' : 'text-slate-200 font-medium'}`}>{task.text}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => toggleSave(task.id)}
                                                className={`p-2 rounded-md transition-all duration-200 ${task.saved ? 'text-cyan-400' : 'text-slate-600 hover:text-cyan-400'}`}
                                                style={task.saved ? { background: 'rgba(6,182,212,0.15)' } : undefined}
                                            >
                                                <Bookmark size={18} className={task.saved ? "fill-current" : ""} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => deleteTask(task.id)}
                                                className="p-2 text-slate-600 hover:text-red-400 rounded-md transition-all duration-200 hover:bg-red-500/10"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
