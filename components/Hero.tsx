interface HeroProps {
    onGetStartedClick: () => void;
}

export default function Hero({ onGetStartedClick }: HeroProps) {
    return (
        <div className="relative bg-slate-900 overflow-hidden">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#4ade80 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
                <div className="text-center max-w-3xl mx-auto">
                    <span className="inline-block py-1 px-3 rounded-full bg-brand-500/10 text-brand-400 text-sm font-semibold tracking-wide border border-brand-500/20 mb-6">
                        Industry Grade Productivity
                    </span>
                    <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl mb-6">
                        Manage your life with <span className="text-brand-500">clarity</span>
                    </h1>
                    <p className="text-xl text-slate-300 mb-10 leading-relaxed">
                        Build a user-friendly web application that allows you to create, categorize, and seamlessly manage your daily to-do lists.
                    </p>
                    <div className="flex justify-center gap-4">
                        {/* Added the onClick handler here */}
                        <button
                            onClick={onGetStartedClick}
                            className="bg-brand-600 hover:bg-brand-500 text-white font-semibold py-3 px-8 rounded-lg shadow-lg shadow-brand-500/30 transition-all transform hover:-translate-y-0.5"
                        >
                            Get Started
                        </button>
                        <button className="bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 px-8 rounded-lg border border-slate-700 transition-all">
                            Learn More
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}