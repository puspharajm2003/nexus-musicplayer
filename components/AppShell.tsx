'use client';
import React from 'react';

interface AppShellProps {
    sidebar: React.ReactNode;
    player: React.ReactNode;
    children: React.ReactNode;
}

export default function AppShell({ sidebar, player, children }: AppShellProps) {
    return (
        <div className="relative w-full h-screen bg-background text-slate-100 overflow-hidden font-sans selection:bg-primary/30">

            {/* Background Ambience */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] animate-float opacity-60"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/20 rounded-full blur-[120px] animate-float animation-delay-200 opacity-60"></div>
                <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] bg-accent/10 rounded-full blur-[100px] animate-pulse-slow opacity-40"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
            </div>

            {/* Main Layout Grid */}
            <div className="relative z-10 w-full h-full flex flex-col lg:flex-row p-4 pb-24 lg:pb-4 gap-4 lg:gap-6 lg:p-6 max-w-[1920px] mx-auto">

                {/* Sidebar Area */}
                <div className="hidden lg:block h-full shrink-0">
                    {/* Sidebar Component Injected Here */}
                    <div className="h-full glass-panel rounded-[2.5rem] overflow-hidden shadow-2xl ring-1 ring-white/5">
                        {sidebar}
                    </div>
                </div>

                {/* Mobile Navigation (Top Bar usually, but we stick to bottom for apps) */}
                {/* We will handle mobile nav bar separately in the content or just hide sidebar on desktop */}

                {/* Center Content Area */}
                <main className="flex-1 h-full min-w-0 flex flex-col gap-6">
                    {children}
                </main>

                {/* Player Panel Area (Desktop) */}
                <div className="hidden lg:block h-full shrink-0">
                    {player}
                </div>

            </div>

            {/* Mobile Bottom Player/Nav Placeholder (If needed, handled by responsive CSS in components) */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 z-50 bg-gradient-to-t from-background to-transparent pointer-events-none">
                {/* Mobile player controls usually go here */}
            </div>

        </div>
    );
}
