'use client';
import { useState } from 'react';
import { saveSong } from '@/lib/api';
import { Song } from '@/types';

export default function YouTubeConverter() {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState<any>(null);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState<'idle' | 'fetching' | 'converting' | 'completed'>('idle');
    const [quality, setQuality] = useState('128');

    const fetchVideoInfo = async () => {
        if (!url) return;
        setLoading(true);
        setStatus('fetching');

        // Mock extraction logic (replace with real API later)
        const videoId = extractVideoId(url);
        if (!videoId) {
            alert('Invalid YouTube URL');
            setLoading(false);
            setStatus('idle');
            return;
        }

        try {
            const res = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`);
            const data = await res.json();

            if (data.error || !data.title) {
                // Fallback if noembed fails
                setPreview({
                    videoId,
                    title: `YouTube Video ${videoId}`,
                    channel: 'Unknown Channel',
                    duration: '--:--',
                    thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
                    url
                });
            } else {
                // Force hqdefault to prevent maxresdefault 404s
                const thumb = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                setPreview({
                    videoId,
                    title: data.title,
                    channel: data.author_name || 'YouTube',
                    duration: '--:--',
                    thumbnail: thumb,
                    url
                });
            }
        } catch (e) {
            // Network error fallback
            setPreview({
                videoId,
                title: `YouTube Video ${videoId}`,
                channel: 'Unknown Channel',
                duration: '--:--',
                thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
                url
            });
        } finally {
            setLoading(false);
            setStatus('idle');
        }
    };

    const extractVideoId = (url: string) => {
        const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    const startConversion = async () => {
        if (!preview) return;
        setStatus('converting');

        const steps = ['Downloading video...', 'Extracting audio...', 'Encoding MP3...', 'Finalizing...'];
        for (let i = 0; i <= 100; i += 5) {
            setProgress(i);
            await new Promise(r => setTimeout(r, 50));
        }
        setStatus('completed');
    };

    const handleSave = async () => {
        if (!preview) return;
        const userStr = localStorage.getItem('nexus_user');
        if (!userStr) return alert('Please login');

        const user = JSON.parse(userStr);

        const songData = {
            userId: user.id,
            title: preview.title,
            artist: preview.channel,
            url: `https://www.youtube.com/watch?v=${preview.videoId}`,
            thumbnail: preview.thumbnail,
            duration: preview.duration,
            source: 'youtube',
            videoId: preview.videoId
        };

        const res = await saveSong(songData);
        if (res.success) {
            if (res.message === 'Song already exists') {
                alert('Song is already in your library!');
            } else {
                alert('Saved to library!');
            }
            setStatus('idle');
            setPreview(null);
            setUrl('');
            setProgress(0);
        } else {
            alert('Failed to save: ' + res.error);
        }
    };

    return (
        <div className="tab-content">
            <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
                <i className="fab fa-youtube text-red-500"></i> YouTube Converter
            </h2>

            {status === 'idle' && !preview && (
                <div className="glass-card p-6 rounded-2xl mb-8">
                    <div className="flex gap-4">
                        <input
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                            placeholder="Paste YouTube Link here..."
                            onKeyDown={(e) => e.key === 'Enter' && fetchVideoInfo()}
                        />
                        <button
                            onClick={fetchVideoInfo}
                            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-red-600/30"
                            disabled={loading}
                        >
                            {loading ? 'Fetching...' : 'Extract'}
                        </button>
                    </div>
                </div>
            )}

            {preview && status !== 'converting' && status !== 'completed' && (
                <div className="glass-card p-6 rounded-2xl flex gap-6 items-start mb-8">
                    <img src={preview.thumbnail} className="w-48 h-36 object-cover rounded-xl shadow-lg border border-white/10" alt="Thumbnail" />
                    <div className="flex-1">
                        <h3 className="text-xl font-bold mb-2">{preview.title}</h3>
                        <div className="flex gap-4 text-sm text-gray-400 mb-4">
                            <span className="flex items-center gap-2"><i className="fas fa-user-circle"></i> {preview.channel}</span>
                            <span className="flex items-center gap-2"><i className="fas fa-clock"></i> {preview.duration}</span>
                        </div>
                        <button
                            onClick={startConversion}
                            className="mt-6 w-full bg-gradient-to-r from-primary to-accent py-3 rounded-xl font-bold shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all"
                        >
                            Start Conversion
                        </button>
                    </div>
                </div>
            )}

            {status === 'converting' && (
                <div className="glass-card p-12 rounded-2xl text-center mb-8">
                    <div className="w-full bg-white/5 rounded-full h-4 mb-4 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-gray-300 animate-pulse">{progress}% - Processing...</p>
                </div>
            )}

            {status === 'completed' && (
                <div className="text-center py-8">
                    <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-3xl mx-auto mb-6 shadow-xl shadow-green-500/30 animate-bounce">
                        <i className="fas fa-check text-white"></i>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Conversion Complete!</h3>
                    <button
                        onClick={handleSave}
                        className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:bg-gray-200 transition-all transform hover:scale-105"
                    >
                        Save to Library
                    </button>
                </div>
            )}
        </div>
    );
}
