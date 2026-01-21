'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import Sidebar from '@/components/Sidebar';
import Player from '@/components/Player';
import Playlist from '@/components/Playlist';
import YouTubeConverter from '@/components/YouTubeConverter';
import ThemeSelector from '@/components/ThemeSelector';
import { getCommunityTracks } from '@/lib/api';
import { Song } from '@/types';

export default function Home() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('playlist');
    const [songs, setSongs] = useState<Song[]>([]);
    const [currentTrackIndex, setCurrentTrackIndex] = useState(-1);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);

    useEffect(() => {
        // Authenticate user
        const user = localStorage.getItem('nexus_user');
        if (!user) {
            router.push('/login');
        } else {
            setIsLoadingAuth(false);
            loadSongs();
        }
    }, [router]);

    const loadSongs = async () => {
        try {
            const tracks = await getCommunityTracks();
            setSongs(tracks);
        } catch (e) {
            console.error("Failed to load songs", e);
        }
    };

    if (isLoadingAuth) {
        return (
            <div className="flex items-center justify-center h-screen w-screen bg-background">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    const handlePlay = (index: number) => {
        setCurrentTrackIndex(index);
    };

    const currentTrack = currentTrackIndex >= 0 && currentTrackIndex < songs.length ? songs[currentTrackIndex] : null;

    const handleNext = () => {
        if (currentTrackIndex < songs.length - 1) {
            setCurrentTrackIndex(currentTrackIndex + 1);
        } else {
            setCurrentTrackIndex(0); // Loop
        }
    };

    const handlePrev = () => {
        if (currentTrackIndex > 0) {
            setCurrentTrackIndex(currentTrackIndex - 1);
        } else {
            setCurrentTrackIndex(songs.length - 1);
        }
    };

    return (
        <AppShell
            sidebar={
                <Sidebar
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                />
            }
            player={
                <Player
                    currentTrack={currentTrack}
                    onNext={handleNext}
                    onPrev={handlePrev}
                    onEnded={handleNext}
                />
            }
        >
            {/* Dynamic Content Area */}
            <div className="h-full flex flex-col">
                {activeTab === 'playlist' && (
                    <Playlist
                        songs={songs}
                        currentTrackIndex={currentTrackIndex}
                        onPlay={handlePlay}
                        onClear={() => setSongs([])}
                        onShuffle={() => { }}
                    />
                )}

                {activeTab === 'youtube' && <YouTubeConverter />}

                {activeTab === 'lyrics' && (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                        <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6 animate-pulse-slow">
                            <i className="fas fa-microphone-alt text-4xl text-primary"></i>
                        </div>
                        <h3 className="text-2xl font-bold mb-2 text-white">Lyrics Mode</h3>
                        <p>Play a song to follow along with the lyrics.</p>
                    </div>
                )}

                {activeTab === 'stats' && (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                        <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6">
                            <i className="fas fa-chart-pie text-4xl text-secondary"></i>
                        </div>
                        <h3 className="text-2xl font-bold mb-2 text-white">Your Statistics</h3>
                        <p>Detailed listening insights coming soon.</p>
                    </div>
                )}

                {activeTab === 'settings' && (
                    <div className="flex-1 p-8">
                        <h2 className="text-3xl font-bold text-white mb-8">Settings</h2>
                        <div className="max-w-xl space-y-8">
                            <section>
                                <h3 className="text-xl font-semibold text-white mb-4">Appearance</h3>
                                <ThemeSelector />
                            </section>

                            <section className="opacity-50 pointer-events-none">
                                <h3 className="text-xl font-semibold text-white mb-4">Account</h3>
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                                    <p>User account management coming soon.</p>
                                </div>
                            </section>
                        </div>
                    </div>
                )}
            </div>
        </AppShell>
    );
}
