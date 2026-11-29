import { Mail } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="mt-12 border-t border-cyan-500/10" style={{ background: 'rgba(2, 6, 23, 0.95)', backdropFilter: 'blur(20px)' }}>
            {/* Top cyan glow line */}
            <div className="h-px w-full" style={{ background: 'linear-gradient(90deg, transparent, rgba(6,182,212,0.4), transparent)' }}></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                    <h3 className="text-cyan-400 text-lg font-semibold mb-4 tracking-wide">TaskMaster</h3>
                    <p className="text-sm leading-relaxed text-slate-500">
                        A highly scalable, interactive web application designed to streamline daily productivity and manage tasks across various categories seamlessly.
                    </p>
                </div>
                <div>
                    <h3 className="text-cyan-400 text-lg font-semibold mb-4 tracking-wide">Developer Info</h3>
                    <p className="text-sm text-slate-500 mb-2">Designed &amp; Developed by <strong className="text-slate-300">Anupriyo Nag</strong></p>
                    <p className="text-sm text-slate-500">Engineering Student &amp; Web Development Intern</p>
                </div>
                <div>
                    <h3 className="text-cyan-400 text-lg font-semibold mb-4 tracking-wide">Connect</h3>
                    <div className="flex gap-4">
                        <a href="#" className="text-slate-500 hover:text-cyan-400 transition-all duration-200 hover:drop-shadow-[0_0_6px_rgba(6,182,212,0.7)]" aria-label="GitHub">
                            <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                                <path d="M9 18c-4.51 2-5-2-7-2" />
                            </svg>
                        </a>
                        <a href="#" className="text-slate-500 hover:text-cyan-400 transition-all duration-200 hover:drop-shadow-[0_0_6px_rgba(6,182,212,0.7)]" aria-label="LinkedIn">
                            <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                                <rect width="4" height="12" x="2" y="9" />
                                <circle cx="4" cy="4" r="2" />
                            </svg>
                        </a>
                        <a href="#" className="text-slate-500 hover:text-cyan-400 transition-all duration-200 hover:drop-shadow-[0_0_6px_rgba(6,182,212,0.7)]">
                            <Mail size={20} />
                        </a>
                    </div>
                </div>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 text-center text-sm text-slate-600 border-t border-white/5 pt-6">
                &copy; {new Date().getFullYear()} TaskMaster App. All rights reserved. Ready for Vercel Deployment.
            </div>
        </footer>
    );
}
