import { useState, useEffect } from 'react';
import { Song } from '@/types';

interface LyricsViewProps {
    currentTrack: Song | null;
}

export default function LyricsView({ currentTrack }: LyricsViewProps) {
    const [lyrics, setLyrics] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!currentTrack) return;

        const fetchLyrics = async () => {
            setIsLoading(true);
            setError('');
            setLyrics('');

            try {
                // Heuristic to clean titles (remove (feat. X), [Official Video], etc)
                const cleanTitle = currentTrack.title.replace(/[\(\[](feat|ft|official|video).*[\)\]]/gi, "").trim();
                const cleanArtist = (currentTrack.artist || '').trim();

                if (!cleanArtist || cleanArtist === 'Unknown Artist') {
                    throw new Error("Artist name required");
                }

                const res = await fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(cleanArtist)}/${encodeURIComponent(cleanTitle)}`);
                const data = await res.json();

                if (data.lyrics) {
                    setLyrics(data.lyrics);
                } else {
                    setError('Lyrics not found');
                }
            } catch (err) {
                setError('Could not fetch lyrics');
            } finally {
                setIsLoading(false);
            }
        };

        fetchLyrics();
    }, [currentTrack]);

    if (!currentTrack) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <i className="fas fa-music text-4xl mb-4 opacity-50"></i>
                <p>Play a song to see lyrics</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col p-6 overflow-hidden">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white">{currentTrack.title}</h2>
                <p className="text-primary font-medium">{currentTrack.artist}</p>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar text-center">
                {isLoading ? (
                    <div className="flex justify-center py-10">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                    </div>
                ) : error ? (
                    <div className="py-10 text-slate-500">
                        <p>{error}</p>
                        <p className="text-xs mt-2">Try searching manually later</p>
                    </div>
                ) : (
                    <p className="whitespace-pre-wrap text-lg text-slate-200 leading-relaxed font-medium">
                        {lyrics}
                    </p>
                )}
            </div>
        </div>
    );
}
