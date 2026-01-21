'use client';
import { useRef, useState, useEffect } from 'react';
import { Song } from '@/types';

interface PlayerProps {
    currentTrack: Song | null;
    onNext: () => void;
    onPrev: () => void;
    onEnded: () => void;
    isShuffled?: boolean;
    repeatMode?: 'none' | 'one' | 'all';
    onToggleShuffle?: () => void;
    onToggleRepeat?: () => void;
}

// ... (imports)
declare global {
    interface Window {
        onYouTubeIframeAPIReady: () => void;
        YT: any;
        webkitAudioContext: typeof AudioContext;
    }
}

export default function Player({
    currentTrack,
    onNext,
    onPrev,
    onEnded,
    isShuffled = false,
    repeatMode = 'none',
    onToggleShuffle,
    onToggleRepeat
}: PlayerProps) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const ytPlayerRef = useRef<any>(null);
    const progressInterval = useRef<NodeJS.Timeout | null>(null);

    // Audio Context Refs
    const audioContextRef = useRef<AudioContext | null>(null);
    const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
    const bassNodeRef = useRef<BiquadFilterNode | null>(null);
    const trebleNodeRef = useRef<BiquadFilterNode | null>(null);
    const gainNodeRef = useRef<GainNode | null>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState('0:00');
    const [duration, setDuration] = useState('0:00');
    const [volume, setVolume] = useState(70);
    const [isYouTube, setIsYouTube] = useState(false);

    // EQ State
    const [bass, setBass] = useState(0);
    const [treble, setTreble] = useState(0);
    const [showEq, setShowEq] = useState(false);
    const [isKaraoke, setIsKaraoke] = useState(false);


    // Karaoke Refs
    const splitterRef = useRef<ChannelSplitterNode | null>(null);
    const mergerRef = useRef<ChannelMergerNode | null>(null);
    const inverterRef = useRef<GainNode | null>(null);

    // Initialize Audio Context (Lazy load on user interaction/mount)
    useEffect(() => {
        if (!audioRef.current || audioContextRef.current) return;

        // Only init if we are in browser
        if (typeof window === 'undefined') return;

        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        const ctx = new AudioContextClass();
        let source: MediaElementAudioSourceNode;
        try {
            source = ctx.createMediaElementSource(audioRef.current);
        } catch (e) {
            console.warn("Audio source already connected or error:", e);
            return;
        }

        // Bass Filter
        const bassNode = ctx.createBiquadFilter();
        bassNode.type = 'lowshelf';
        bassNode.frequency.value = 200; // Hz
        bassNode.gain.value = bass;

        // Treble Filter
        const trebleNode = ctx.createBiquadFilter();
        trebleNode.type = 'highshelf';
        trebleNode.frequency.value = 2000; // Hz
        trebleNode.gain.value = treble;

        // Gain (Volume)
        const gainNode = ctx.createGain();
        gainNode.gain.value = volume / 100;

        // Karaoke Nodes
        const splitter = ctx.createChannelSplitter(2);
        const merger = ctx.createChannelMerger(2);
        const inverter = ctx.createGain();
        inverter.gain.value = -1;

        // Store Refs
        audioContextRef.current = ctx;
        sourceNodeRef.current = source;
        bassNodeRef.current = bassNode;
        trebleNodeRef.current = trebleNode;
        gainNodeRef.current = gainNode;
        splitterRef.current = splitter;
        mergerRef.current = merger;
        inverterRef.current = inverter;

        // Initial Connection (Normal)
        connectAudioGraph(false);

        // Helper to reconnect
        function connectAudioGraph(karaoke: boolean) {
            if (!source || !bassNode || !trebleNode || !gainNode) return;

            // Disconnect everything to be safe
            source.disconnect();
            splitter.disconnect();
            inverter.disconnect();
            merger.disconnect();
            bassNode.disconnect();
            trebleNode.disconnect();
            gainNode.disconnect();

            if (karaoke) {
                // Source -> Splitter
                source.connect(splitter);

                // L -> Merger L & Merger R (Mono)
                splitter.connect(merger, 0, 0);
                splitter.connect(merger, 0, 1);

                // R -> Inverter -> Merger (Cancels center)
                // Actually: L - R. 
                // L goes to Merger. R goes to Inverter -> Merger.
                // Left Channel: L + (-R)
                splitter.connect(merger, 0, 0); // L -> L
                splitter.connect(inverter, 1, 0); // R -> Invert
                inverter.connect(merger, 0, 0); // -R -> L (So L = L-R)

                // Duplicate to Right output specifically
                splitter.connect(merger, 0, 1);
                inverter.connect(merger, 0, 1);

                merger.connect(bassNode);
            } else {
                source.connect(bassNode);
            }

            bassNode.connect(trebleNode);
            trebleNode.connect(gainNode);
            gainNode.connect(ctx.destination);
        }
    }, []);

    // Effect to toggle karaoke
    useEffect(() => {
        if (!sourceNodeRef.current || !bassNodeRef.current) return;

        // Use the same logic as init but with current refs
        const source = sourceNodeRef.current;
        const splitter = splitterRef.current!;
        const merger = mergerRef.current!;
        const inverter = inverterRef.current!;
        const bassNode = bassNodeRef.current;
        const trebleNode = trebleNodeRef.current!;
        const gainNode = gainNodeRef.current!;
        const ctx = audioContextRef.current!;

        // Disconnect
        source.disconnect();
        splitter.disconnect();
        inverter.disconnect();
        merger.disconnect();
        // Don't disconnect bass/treble/gain chain from each other, just input

        if (isKaraoke) {
            source.connect(splitter);
            // Simple Center Cancel: L + (-R)
            // L -> L
            splitter.connect(merger, 0, 0);
            splitter.connect(merger, 0, 1); // Copy L to R out

            // R -> Invert -> L & R logic?
            // To cancel center (L=C+S, R=C-S), L-R = 2S.
            splitter.connect(inverter, 1, 0);
            inverter.connect(merger, 0, 0);
            inverter.connect(merger, 0, 1);

            merger.connect(bassNode);
        } else {
            source.connect(bassNode);
        }
    }, [isKaraoke]);

    // Update EQ
    useEffect(() => {
        if (bassNodeRef.current) bassNodeRef.current.gain.value = bass;
        if (trebleNodeRef.current) trebleNodeRef.current.gain.value = treble;
    }, [bass, treble]);

    // Initialize YouTube API
    useEffect(() => {
        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

            window.onYouTubeIframeAPIReady = () => {
                // API Loaded, player will init on first track load
            };
        }
    }, []);

    // Handle Track Change
    useEffect(() => {
        // Clear previous intervals
        if (progressInterval.current) clearInterval(progressInterval.current);

        if (currentTrack) {
            const isYT = currentTrack.source === 'youtube' && !!currentTrack.videoId;
            setIsYouTube(isYT);

            if (isYT) {
                // Pause Audio
                if (audioRef.current) audioRef.current.pause();

                if (ytPlayerRef.current) {
                    ytPlayerRef.current.loadVideoById(currentTrack.videoId);
                    ytPlayerRef.current.playVideo();
                } else {
                    // Create Player
                    if (window.YT && window.YT.Player) {
                        createYTPlayer(currentTrack.videoId!);
                    } else {
                        // Retry if API not ready
                        const checkYT = setInterval(() => {
                            if (window.YT && window.YT.Player) {
                                createYTPlayer(currentTrack.videoId!);
                                clearInterval(checkYT);
                            }
                        }, 100);
                    }
                }
            } else {
                // Standard Audio
                if (ytPlayerRef.current && ytPlayerRef.current.pauseVideo) ytPlayerRef.current.pauseVideo();

                if (audioRef.current) {
                    audioRef.current.src = currentTrack.url || '';
                    audioRef.current.play()
                        .then(() => setIsPlaying(true))
                        .catch(e => console.error("Playback error:", e));
                }
            }
        } else {
            setIsPlaying(false);
            setProgress(0);
            setCurrentTime('0:00');
            setDuration('0:00');
            if (audioRef.current) audioRef.current.pause();
            if (ytPlayerRef.current && ytPlayerRef.current.pauseVideo) ytPlayerRef.current.stopVideo();
        }
    }, [currentTrack]);

    const createYTPlayer = (videoId: string) => {
        ytPlayerRef.current = new window.YT.Player('youtube-player-hidden', {
            height: '1',
            width: '1',
            videoId: videoId,
            playerVars: {
                'playsinline': 1,
                'controls': 0,
                'disablekb': 1
            },
            events: {
                'onReady': (event: any) => {
                    event.target.playVideo();
                    event.target.setVolume(volume);
                    setIsPlaying(true);
                },
                'onStateChange': (event: any) => {
                    // 1 = Playing, 2 = Paused, 0 = Ended
                    if (event.data === 1) {
                        setIsPlaying(true);
                        startYTProgress();
                    } else if (event.data === 2) {
                        setIsPlaying(false);
                        stopYTProgress();
                    } else if (event.data === 0) {
                        onEnded();
                        stopYTProgress();
                    }
                }
            }
        });
    };

    const startYTProgress = () => {
        if (progressInterval.current) clearInterval(progressInterval.current);
        progressInterval.current = setInterval(() => {
            if (ytPlayerRef.current && ytPlayerRef.current.getCurrentTime) {
                const cur = ytPlayerRef.current.getCurrentTime();
                const dur = ytPlayerRef.current.getDuration();
                if (dur > 0) {
                    setProgress((cur / dur) * 100);
                    setCurrentTime(formatTime(cur));
                    setDuration(formatTime(dur));
                }
            }
        }, 1000);
    };

    const stopYTProgress = () => {
        if (progressInterval.current) clearInterval(progressInterval.current);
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

    const togglePlay = () => {
        if (!currentTrack) return;

        if (isYouTube && ytPlayerRef.current) {
            if (isPlaying) ytPlayerRef.current.pauseVideo();
            else ytPlayerRef.current.playVideo();
        } else if (audioRef.current) {
            if (isPlaying) audioRef.current.pause();
            else audioRef.current.play();
            setIsPlaying(!isPlaying);
        }
    };

    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!currentTrack) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;

        let dur = 0;
        if (isYouTube && ytPlayerRef.current) {
            dur = ytPlayerRef.current.getDuration();
        } else if (audioRef.current) {
            dur = audioRef.current.duration;
        }

        if (dur) {
            const newTime = (clickX / width) * dur;
            if (isYouTube && ytPlayerRef.current) {
                ytPlayerRef.current.seekTo(newTime, true);
            } else if (audioRef.current) {
                audioRef.current.currentTime = newTime;
            }
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseInt(e.target.value);
        setVolume(val);
        if (isYouTube && ytPlayerRef.current) {
            ytPlayerRef.current.setVolume(val);
        }

        // Use gain node if available for local audio
        if (gainNodeRef.current) {
            gainNodeRef.current.gain.value = val / 100;
        } else if (audioRef.current) {
            audioRef.current.volume = val / 100;
        }
    };

    const formatTime = (seconds: number) => {
        if (isNaN(seconds)) return '0:00';
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
        <div className="w-full lg:w-[400px] h-auto lg:h-full p-6 flex flex-col justify-center relative z-20">
            {/* Hidden YouTube Container - Must be 1x1 to prevent background throttling */}
            <div id="youtube-player-hidden" className="absolute pointer-events-none w-1 h-1 top-0 left-0 -z-10" style={{ opacity: 0.01 }}></div>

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
                    {isYouTube && (
                        <div className="absolute top-4 right-4 bg-red-600/80 backdrop-blur pl-2 pr-3 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1 shadow-lg">
                            <i className="fab fa-youtube"></i> YouTube
                        </div>
                    )}

                    {/* EQ & Karaoke Toggle Buttons */}
                    {!isYouTube && currentTrack && (
                        <div className="absolute bottom-4 left-4 flex gap-2">
                            <button
                                onClick={() => setShowEq(!showEq)}
                                className={`p-2 rounded-full glass-icon text-xs font-bold ${showEq ? 'bg-primary text-white' : 'text-slate-300'}`}
                            >
                                EQ
                            </button>
                            <button
                                onClick={() => setIsKaraoke(!isKaraoke)}
                                className={`p-2 rounded-full glass-icon text-xs font-bold flex items-center gap-1 ${isKaraoke ? 'bg-secondary text-white' : 'text-slate-300'}`}
                                title="Karaoke Mode (Vocal Remover)"
                            >
                                <i className="fas fa-microphone"></i>
                            </button>
                        </div>
                    )}
                </div>

                {/* Track Info */}
                <div className="text-center mb-6 relative z-10">
                    <h2 className="text-3xl font-bold text-white mb-2 truncate px-2 font-display tracking-tight">
                        {currentTrack?.title || 'Connect Your Music'}
                    </h2>
                    <p className="text-slate-400 font-medium truncate px-4 text-lg">
                        {currentTrack?.artist || 'Select a song to start listening'}
                    </p>
                </div>

                {/* Equalizer Controls (Conditional) */}
                {showEq && !isYouTube && (
                    <div className="mb-6 p-4 bg-black/20 rounded-2xl animate-fade-in-up">
                        <div className="flex gap-4 mb-2">
                            <div className="flex-1">
                                <label className="text-xs text-slate-400 block mb-1">Bass</label>
                                <input type="range" min="-10" max="10" value={bass} onChange={(e) => setBass(parseInt(e.target.value))} className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-primary" />
                            </div>
                            <div className="flex-1">
                                <label className="text-xs text-slate-400 block mb-1">Treble</label>
                                <input type="range" min="-10" max="10" value={treble} onChange={(e) => setTreble(parseInt(e.target.value))} className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-secondary" />
                            </div>
                        </div>
                    </div>
                )}

                {/* Progress */}
                <div className="mb-6 group">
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
                    <button
                        onClick={onToggleShuffle}
                        className={`transition-colors p-2 ${isShuffled ? 'text-primary' : 'text-slate-400 hover:text-white'}`}
                        title="Shuffle"
                    >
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

                    <button
                        onClick={onToggleRepeat}
                        className={`transition-colors p-2 relative ${repeatMode !== 'none' ? 'text-primary' : 'text-slate-400 hover:text-white'}`}
                        title="Repeat"
                    >
                        <i className={`fas ${repeatMode === 'one' ? 'fa-redo-alt' : 'fa-redo'} text-lg`}></i>
                        {repeatMode === 'one' && <span className="absolute text-[10px] font-bold -top-1 right-0">1</span>}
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
                onError={(e) => {
                    console.error("Audio Playback Error:", e);
                    console.error("Failed URL source:", currentTrack?.url);
                    // alert("Playback failed. File source not found."); 
                }}
            />
        </div>
    );
}
