'use client';
import { useTheme } from './ThemeContext';

export default function ThemeSelector() {
    const { theme, setTheme } = useTheme();

    const themes = [
        { id: 'default', name: 'Royal Navy', color: '#3b82f6' },
        { id: 'obsidian', name: 'Pure Obsidian', color: '#f59e0b' },
        { id: 'midnight', name: 'Midnight Purple', color: '#c084fc' },
    ];

    return (
        <div className="p-4 bg-surface/50 rounded-2xl border border-white/10 backdrop-blur-xl">
            <h3 className="text-sm font-bold text-slate-400 mb-3 uppercase tracking-wider">Appearance</h3>
            <div className="flex gap-3">
                {themes.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setTheme(t.id as any)}
                        className={`group relative w-12 h-12 rounded-full border-2 transition-all ${theme === t.id ? 'border-white scale-110 shadow-lg shadow-primary/20' : 'border-transparent hover:scale-105'
                            }`}
                        style={{ backgroundColor: t.color }}
                        title={t.name}
                    >
                        {theme === t.id && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <i className="fas fa-check text-white drop-shadow-md"></i>
                            </div>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
