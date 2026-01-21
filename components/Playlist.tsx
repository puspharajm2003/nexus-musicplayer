'use client';
import { Song } from '@/types';

interface PlaylistProps {
    songs: Song[];
    currentTrackIndex: number;
    onPlay: (index: number) => void;
    onClear: () => void;
    onShuffle: () => void;
}

export default function Playlist({ songs, currentTrackIndex, onPlay, onClear, onShuffle }: PlaylistProps) {
    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-end mb-6 px-2">
                <div>
                    <h2 className="text-3xl font-display font-bold text-white tracking-tight">Your Library</h2>
                    <p className="text-slate-400 mt-1 font-medium">{songs.length} Tracks • All your music in one place</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={onClear} className="glass-icon group bg-red-500/10 hover:bg-red-500/20 hover:text-red-400" title="Clear Playlist">
                        <i className="fas fa-trash transition-transform group-hover:shake"></i>
                    </button>
                    <button onClick={onShuffle} className="glass-icon group" title="Shuffle All">
                        <i className="fas fa-random text-primary transition-transform group-hover:rotate-180 duration-500"></i>
                    </button>
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 -mr-2">
                <div className="space-y-3 pb-8">
                    {songs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center opacity-70">
                            <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center mb-6 animate-float">
                                <i className="fas fa-music text-4xl text-primary/50"></i>
                            </div>
                            <h3 className="text-2xl font-bold mb-2">Your playlist is empty</h3>
                            <p className="text-slate-400 max-w-xs">Start adding some tunes to build your personal collection.</p>
                        </div>
                    ) : (
                        songs.map((track, index) => (
                            <div
                                key={index}
                                onClick={() => onPlay(index)}
                                className={`group flex items-center gap-4 p-3 rounded-2xl cursor-pointer transition-all duration-200 border border-transparent ${index === currentTrackIndex
                                        ? 'bg-active-glass border-primary/20 shadow-lg scale-[1.01]'
                                        : 'hover:bg-white/5 hover:border-white/5 hover:scale-[1.01]'
                                    }`}
                            >
                                {/* Index/Playing Indicator */}
                                <div className="w-8 flex justify-center text-slate-500 font-medium text-sm">
                                    {index === currentTrackIndex ? (
                                        <div className="flex gap-[2px] h-3 items-end">
                                            <span className="w-1 bg-primary h-full animate-[bounce_1s_infinite]"></span>
                                            <span className="w-1 bg-primary h-2/3 animate-[bounce_1.2s_infinite]"></span>
                                            <span className="w-1 bg-primary h-full animate-[bounce_0.8s_infinite]"></span>
                                        </div>
                                    ) : (
                                        <span className="group-hover:hidden">{index + 1}</span>
                                    )}
                                    <i className={`fas fa-play text-xs text-white hidden ${index !== currentTrackIndex ? 'group-hover:block' : ''}`}></i>
                                </div>

                                {/* Art */}
                                <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-md flex-shrink-0 group-hover:shadow-primary/20">
                                    <img
                                        src={track.thumbnail || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=100'}
                                        loading="lazy"
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        alt={track.title}
                                    />
                                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <h4 className={`font-semibold truncate text-base leading-tight mb-1 ${index === currentTrackIndex ? 'text-primary-glow' : 'text-white group-hover:text-primary-glow transition-colors'
                                        }`}>{track.title}</h4>
                                    <p className="text-xs text-slate-400 truncate">{track.artist || 'Unknown Artist'}</p>
                                </div>

                                {/* Duration/Actions */}
                                <div className="flex items-center gap-4 px-2">
                                    <span className="text-xs text-slate-500 font-medium">{track.duration || '3:45'}</span>
                                    <button className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-2">
                                        <i className="far fa-heart"></i>
                                    </button>
                                    <button className="text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity p-2">
                                        <i className="fas fa-ellipsis-h"></i>
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
