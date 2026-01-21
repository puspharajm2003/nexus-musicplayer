'use client';
import { useRef, useState, useEffect } from 'react';
import { Song } from '@/types';

interface PlayerProps {
    currentTrack: Song | null;
    onNext: () => void;
    onPrev: () => void;
    onEnded: () => void;
}

export default function Player({ currentTrack, onNext, onPrev, onEnded }: PlayerProps) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState('0:00');
    const [duration, setDuration] = useState('0:00');
    const [volume, setVolume] = useState(70);

    useEffect(() => {
        if (currentTrack && audioRef.current) {
            audioRef.current.src = currentTrack.url || '';
            audioRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(e => console.error("Playback error:", e));
        } else {
            setIsPlaying(false);
            setProgress(0);
            setCurrentTime('0:00');
            setDuration('0:00');
        }
    }, [currentTrack]);

    const togglePlay = () => {
        if (!audioRef.current || !currentTrack) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleTimeUpdate = () => {
        if (!audioRef.current) return;
        const current = audioRef.current.currentTime;
        const dur = audioRef.current.duration;
        if (dur) {
            const pct = (current / dur) * 100;
            setProgress(pct);
            setCurrentTime(formatTime(current));
            setDuration(formatTime(dur));
        }
    };

    const formatTime = (seconds: number) => {
        if (isNaN(seconds)) return '0:00';
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!audioRef.current || !currentTrack) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;
        const dur = audioRef.current.duration;
        if (dur) {
            audioRef.current.currentTime = (clickX / width) * dur;
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseInt(e.target.value);
        setVolume(val);
        if (audioRef.current) {
            audioRef.current.volume = val / 100;
        }
    };

    return (
        <div className="w-full lg:w-[400px] h-auto lg:h-full p-6 flex flex-col justify-center relative z-20">
            {/* Glass Card Container */}
            <div className="relative w-full h-full lg:max-h-[85vh] flex flex-col justify-between bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-[3rem] p-8 border border-white/10 shadow-2xl overflow-hidden">

                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                {/* Album Art Area */}
                <div className="relative aspect-square w-full mb-8 group">
                    <div className={`absolute inset-0 bg-gradient-to-tr from-primary to-accent rounded-[2rem] blur-xl opacity-40 group-hover:opacity-60 transition-opacity duration-700 ${isPlaying ? 'animate-pulse-slow' : ''}`}></div>
                    <img
                        src={currentTrack?.thumbnail || 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=800&q=80'}
                        alt="Album Art"
                        className={`relative w-full h-full object-cover rounded-[2rem] shadow-2xl transition-transform duration-700 ${isPlaying ? 'scale-100' : 'scale-95 grayscale-[0.5]'}`}
                    />

                    {/* Floating Info Badges */}
                    {!currentTrack && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-[2rem]">
                            <span className="text-white/80 font-medium">No Track Selected</span>
                        </div>
                    )}
                </div>

                {/* Track Info */}
                <div className="text-center mb-8 relative z-10">
                    <h2 className="text-3xl font-bold text-white mb-2 truncate px-2 font-display tracking-tight">
                        {currentTrack?.title || 'Connect Your Music'}
                    </h2>
                    <p className="text-slate-400 font-medium truncate px-4 text-lg">
                        {currentTrack?.artist || 'Select a song to start listening'}
                    </p>

                    {/* Action Pills */}
                    <div className="flex justify-center gap-4 mt-6">
                        <button className="glass-icon rounded-full !p-3 hover:bg-white/20 hover:scale-110 active:scale-95">
                            <i className="fas fa-heart text-xl"></i>
                        </button>
                        <button className="glass-icon rounded-full !p-3 hover:bg-white/20 hover:scale-110 active:scale-95">
                            <i className="fas fa-plus text-xl"></i>
                        </button>
                    </div>
                </div>

                {/* Progress */}
                <div className="mb-8 group">
                    <div className="h-2 bg-white/10 rounded-full cursor-pointer relative overflow-hidden" onClick={handleSeek}>
                        <div
                            className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-100 group-hover:from-primary/80 group-hover:to-accent/80"
                            style={{ width: `${progress}%` }}
                        >
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] scale-0 group-hover:scale-100 transition-transform"></div>
                        </div>
                    </div>
                    <div className="flex justify-between text-xs font-semibold text-slate-400 mt-3 tracking-wide">
                        <span>{currentTime}</span>
                        <span>{duration !== '0:00' ? duration : '--:--'}</span>
                    </div>
                </div>

                {/* Controls */}
                <div className="flex justify-between items-center mb-6">
                    <button className="text-slate-400 hover:text-white transition-colors p-2">
                        <i className="fas fa-random text-lg"></i>
                    </button>

                    <button onClick={onPrev} className="text-white hover:text-primary transition-colors p-2 hover:scale-110 active:scale-95">
                        <i className="fas fa-step-backward text-2xl"></i>
                    </button>

                    <button
                        onClick={togglePlay}
                        className="w-20 h-20 flex items-center justify-center bg-white text-primary rounded-full shadow-[0_10px_30px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all duration-300 group"
                    >
                        <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play pl-1'} text-3xl group-hover:scale-110 transition-transform`}></i>
                    </button>

                    <button onClick={onNext} className="text-white hover:text-primary transition-colors p-2 hover:scale-110 active:scale-95">
                        <i className="fas fa-step-forward text-2xl"></i>
                    </button>

                    <button className="text-slate-400 hover:text-white transition-colors p-2">
                        <i className="fas fa-redo text-lg"></i>
                    </button>
                </div>

                {/* Volume (Only Visible on Desktop/Large) */}
                <div className="hidden lg:flex items-center gap-3 px-4 py-3 bg-white/5 rounded-2xl">
                    <i className="fas fa-volume-down text-slate-400 text-xs"></i>
                    <input
                        type="range"
                        min="0" max="100"
                        value={volume}
                        onChange={handleVolumeChange}
                        className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
                    />
                    <i className="fas fa-volume-up text-slate-400 text-xs"></i>
                </div>
            </div>

            <audio
                ref={audioRef}
                onTimeUpdate={handleTimeUpdate}
                onEnded={onEnded}
                className="hidden"
            />
        </div>
    );
}
