import React from 'react';

interface SidebarProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
    const menuItems = [
        { id: 'playlist', icon: 'fas fa-music', label: 'Library' },
        { id: 'youtube', icon: 'fab fa-youtube', label: 'YouTube' },
        { id: 'lyrics', icon: 'fas fa-microphone-alt', label: 'Lyrics' },
        { id: 'stats', icon: 'fas fa-chart-pie', label: 'Stats' },
    ];

    return (
        <aside className="w-20 md:w-24 lg:w-64 h-full flex flex-col items-center lg:items-start py-8 px-4 z-20 transition-all duration-300">
            {/* Logo/Brand (Hidden on small, visible on large) */}
            <div className="mb-12 flex items-center justify-center lg:justify-start w-full px-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
                    <i className="fas fa-play text-white text-sm"></i>
                </div>
                <h1 className="hidden lg:block ml-4 font-display font-bold text-xl tracking-wide bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                    NEXUS
                </h1>
            </div>

            {/* Navigation */}
            <nav className="flex-1 w-full space-y-4">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`group w-full flex items-center p-3 rounded-2xl transition-all duration-300 relative overflow-hidden ${activeTab === item.id
                            ? 'bg-active-glass border border-white/10 text-white shadow-lg'
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        {/* Active Indicator Line */}
                        {activeTab === item.id && (
                            <div className="absolute left-0 top-1/4 h-1/2 w-1 bg-primary rounded-r-full shadow-[0_0_10px_rgba(139,92,246,0.5)]" />
                        )}

                        <div className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${activeTab === item.id ? 'scale-105' : 'group-hover:scale-105'
                            }`}>
                            <i className={`${item.icon} text-xl ${activeTab === item.id ? 'text-white' : 'group-hover:text-primary'} transition-colors`}></i>
                        </div>

                        <span className={`hidden lg:block ml-3 font-medium tracking-wide text-sm ${activeTab === item.id ? 'text-white' : 'group-hover:text-slate-200'
                            }`}>
                            {item.label}
                        </span>

                        {/* Glow Effect on Hover */}
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    </button>
                ))}
            </nav>

            {/* Bottom Actions */}
            <div className="w-full space-y-4 pt-8 border-t border-white/5">
                <button className="w-full flex items-center justify-center lg:justify-start p-3 rounded-2xl text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                    <div className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-xl">
                        <i className="fas fa-robot text-lg group-hover:text-accent"></i>
                    </div>
                    <span className="hidden lg:block ml-3 text-sm font-medium">Assistant</span>
                </button>

                <button
                    onClick={() => setActiveTab('settings')}
                    className={`w-full flex items-center justify-center lg:justify-start p-3 rounded-2xl transition-all ${activeTab === 'settings'
                            ? 'bg-active-glass border border-white/10 text-white shadow-lg'
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                >
                    <div className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-xl">
                        <i className={`fas fa-cog text-lg transition-transform duration-500 ${activeTab === 'settings' ? 'rotate-90 text-white' : 'group-hover:rotate-90'}`}></i>
                    </div>
                    <span className="hidden lg:block ml-3 text-sm font-medium">Settings</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
