"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { CheckSquare, LogOut } from 'lucide-react';
import type { SessionUser } from '@/lib/session';

type NavbarProps = {
  user: SessionUser | null;
};

export default function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isLoginPage = pathname === '/login';

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
      setIsLoggingOut(false);
    }
  };

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-xl border-b border-cyan-500/10"
      style={{ background: 'rgba(2, 6, 23, 0.8)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          href={user ? '/' : '/login'}
          className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-all duration-200 group"
        >
          <CheckSquare
            size={28}
            className="stroke-[2.5] drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] group-hover:drop-shadow-[0_0_12px_rgba(6,182,212,1)] transition-all"
          />
          <span className="text-xl font-bold tracking-tight text-white group-hover:text-glow-cyan transition-all">
            TaskMaster
          </span>
        </Link>

        {!isLoginPage && user && (
          <div className="flex items-center gap-6">
            <nav className="flex items-center gap-6">
              <Link
                href="/"
                className={`text-sm font-medium transition-colors duration-200 hover:drop-shadow-[0_0_6px_rgba(6,182,212,0.7)] ${
                  pathname === '/' ? 'text-cyan-400' : 'text-slate-400 hover:text-cyan-400'
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/saved"
                className={`text-sm font-medium transition-colors duration-200 hover:drop-shadow-[0_0_6px_rgba(6,182,212,0.7)] ${
                  pathname === '/saved' ? 'text-cyan-400' : 'text-slate-400 hover:text-cyan-400'
                }`}
              >
                Saved Tasks
              </Link>
            </nav>

            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
              <span className="hidden sm:inline text-xs text-slate-400 max-w-[160px] truncate" title={user.email}>
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-cyan-300 border border-white/10 hover:border-cyan-500/40 bg-white/5 transition-all disabled:opacity-50"
              >
                <LogOut size={14} />
                {isLoggingOut ? 'Signing out...' : 'Sign Out'}
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
