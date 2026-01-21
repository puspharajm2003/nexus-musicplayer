'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import Sidebar from '@/components/Sidebar';
import Player from '@/components/Player';
import Playlist from '@/components/Playlist';
import YouTubeConverter from '@/components/YouTubeConverter';
import ThemeSelector from '@/components/ThemeSelector';
import UserProfileSettings from '@/components/UserProfileSettings';
import LyricsView from '@/components/LyricsView';
import { getCommunityTracks } from '@/lib/api';
import { Song } from '@/types';

export default function Home() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('playlist');
    const [songs, setSongs] = useState<Song[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isMobilePlayerOpen, setIsMobilePlayerOpen] = useState(false);

    // ...

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (activeTab === 'playlist') {
            loadSongs();
        }
    }, [activeTab]);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            // 1. Upload File
            const upRes = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });
            const upData = await upRes.json();

            if (!upData.success) {
                alert('Upload failed: ' + upData.error);
                setIsUploading(false);
                return;
            }

            // 2. Save Song Metadata
            const userStr = localStorage.getItem('nexus_user');
            if (!userStr) return;
            const user = JSON.parse(userStr);

            // Use jsmediatags or just default metadata if implementing properly later
            // For now, use filename as title
            const title = file.name.replace(/\.[^/.]+$/, "");

            const songData = {
                userId: user.id,
                title: title,
                artist: 'Local Upload',
                url: upData.path,
                source: 'local',
                thumbnail: '', // Default placeholder will be used
                duration: '0:00' // Player handles duration
            };

            const saveRes = await fetch('/api/songs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(songData)
            });

            if (saveRes.ok) {
                alert('Song uploaded successfully!');
                loadSongs();
            } else {
                alert('Failed to save song metadata');
            }

        } catch (err) {
            console.error(err);
            alert('Error uploading file');
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleCreatePlaylist = async () => {
        const name = prompt("Enter playlist name:");
        if (!name) return;

        const userStr = localStorage.getItem('nexus_user');
        if (!userStr) return alert("Please login first");
        const user = JSON.parse(userStr);

        try {
            const res = await fetch('/api/playlists', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, userId: user.id })
            });
            const data = await res.json();
            if (data.success) {
                alert(`Playlist "${name}" created!`);
                // TODO: Refresh playlist list when we have a sidebar section for it
            } else {
                alert("Failed to create playlist");
            }
        } catch (e) {
            console.error(e);
            alert("Error creating playlist");
        }
    };
    const [currentTrackIndex, setCurrentTrackIndex] = useState(-1);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);

    // Player State
    const [isShuffled, setIsShuffled] = useState(false);
    const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none');
    const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);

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
            // Reset shuffle indices when songs change
            if (isShuffled) generateShuffleIndices(tracks.length);
        } catch (e) {
            console.error("Failed to load songs", e);
        }
    };

    const generateShuffleIndices = (length: number) => {
        const indices = Array.from({ length }, (_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        setShuffledIndices(indices);
    };

    const toggleShuffle = () => {
        const newShuffle = !isShuffled;
        setIsShuffled(newShuffle);
        if (newShuffle) {
            generateShuffleIndices(songs.length);
        }
    };

    const toggleRepeat = () => {
        setRepeatMode(prev => prev === 'none' ? 'all' : prev === 'all' ? 'one' : 'none');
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

    const handleDeleteSong = async (id: number) => {
        try {
            const res = await fetch(`/api/songs/${id}`, { method: 'DELETE' });
            if (res.ok) {
                // Remove from local state
                const newSongs = songs.filter(s => s.id !== id);
                setSongs(newSongs);
                if (currentTrackIndex >= newSongs.length) {
                    setCurrentTrackIndex(newSongs.length - 1);
                }
            } else {
                alert('Failed to delete song');
            }
        } catch (e) {
            console.error("Delete failed", e);
        }
    };

    const currentTrack = currentTrackIndex >= 0 && currentTrackIndex < songs.length ? songs[currentTrackIndex] : null;

    const handleNext = () => {
        if (songs.length === 0) return;

        if (repeatMode === 'one') {
            // Re-play current
            // In a real audio element, we'd just seek to 0, but here triggering 'next' 
            // with same index might require the Player to handle 'seek to start' logic or ID change.
            // For now, keeping index same is enough for the Player useEffect to re-trigger if logic allows,
            // BUT normally React won't re-render if state doesn't change.
            // Best way: Force a seek in Player, OR briefly set null then back. 
            // Actually Player logic with 'youtube'/Audio handles distinct plays.
            // Let's rely on standard index progression for 'all/none' and handle 'one' by not changing index.
            // BUT: 'onEnded' calls this. 
            const player = document.querySelector('audio');
            if (player) { player.currentTime = 0; player.play(); }
            return;
        }

        if (isShuffled && shuffledIndices.length > 0) {
            // Find current index in shuffled array
            const currentShuffleIdx = shuffledIndices.indexOf(currentTrackIndex);
            if (currentShuffleIdx < shuffledIndices.length - 1) {
                setCurrentTrackIndex(shuffledIndices[currentShuffleIdx + 1]);
            } else {
                // End of shuffle list
                if (repeatMode === 'all') setCurrentTrackIndex(shuffledIndices[0]);
            }
        } else {
            if (currentTrackIndex < songs.length - 1) {
                setCurrentTrackIndex(currentTrackIndex + 1);
            } else {
                if (repeatMode === 'all') setCurrentTrackIndex(0); // Loop
            }
        }
    };

    const handlePrev = () => {
        if (songs.length === 0) return;

        if (isShuffled && shuffledIndices.length > 0) {
            const currentShuffleIdx = shuffledIndices.indexOf(currentTrackIndex);
            if (currentShuffleIdx > 0) {
                setCurrentTrackIndex(shuffledIndices[currentShuffleIdx - 1]);
            } else {
                setCurrentTrackIndex(shuffledIndices[shuffledIndices.length - 1]);
            }
        } else {
            if (currentTrackIndex > 0) {
                setCurrentTrackIndex(currentTrackIndex - 1);
            } else {
                setCurrentTrackIndex(songs.length - 1);
            }
        }
    };

    return (
        <AppShell
            sidebar={
                <Sidebar
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                />
            }
            player={
                <div className={`
                    fixed inset-0 z-50 bg-background lg:bg-transparent lg:static lg:block
                    ${isMobilePlayerOpen ? 'block' : 'hidden'}
                 `}>
                    {/* Mobile Back Button */}
                    <button
                        className="lg:hidden absolute top-4 left-4 z-50 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white"
                        onClick={() => setIsMobilePlayerOpen(false)}
                    >
                        <i className="fas fa-chevron-down"></i>
                    </button>

                    <Player
                        currentTrack={currentTrack}
                        onNext={handleNext}
                        onPrev={handlePrev}
                        onEnded={handleNext}
                        isShuffled={isShuffled}
                        repeatMode={repeatMode}
                        onToggleShuffle={toggleShuffle}
                        onToggleRepeat={toggleRepeat}
                    />
                </div>
            }
        >
            {/* Mobile Header */}
            <div className="lg:hidden flex items-center justify-between p-4 mb-4">
                <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white"
                >
                    <i className="fas fa-bars"></i>
                </button>
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center">
                        <i className="fas fa-play text-white text-xs"></i>
                    </div>
                    <span className="font-display font-bold text-lg text-white">NEXUS</span>
                </div>
                <div className="w-10"></div> {/* Spacer */}
            </div>

            {/* Dynamic Content Area */}
            <div className="h-full flex flex-col">
                {activeTab === 'playlist' && (
                    <Playlist
                        songs={songs}
                        currentTrackIndex={currentTrackIndex}
                        onPlay={handlePlay}
                        onClear={() => setSongs([])}
                        onShuffle={toggleShuffle}
                        onDelete={handleDeleteSong}
                        onRefresh={loadSongs}
                        onUpload={handleUploadClick}
                        onCreatePlaylist={handleCreatePlaylist}
                    />
                )}

                {/* Hidden File Input */}
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="audio/*"
                    className="hidden"
                />

                {activeTab === 'youtube' && <YouTubeConverter />}

                {activeTab === 'lyrics' && <LyricsView currentTrack={currentTrack} />}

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
                    <div className="flex-1 p-8 overflow-y-auto">
                        <h2 className="text-3xl font-bold text-white mb-8">Settings</h2>
                        <div className="max-w-xl space-y-12">
                            <UserProfileSettings />

                            <section>
                                <h3 className="text-xl font-semibold text-white mb-4">Appearance</h3>
                                <ThemeSelector />
                            </section>
                        </div>
                    </div>
                )}
            </div>
            {/* Mobile Mini Player Bar */}
            {currentTrack && !isMobilePlayerOpen && (
                <div
                    className="lg:hidden fixed bottom-20 left-4 right-4 bg-white/10 backdrop-blur-xl border border-white/10 p-3 rounded-2xl flex items-center gap-3 z-30 cursor-pointer shadow-xl animate-slide-up"
                    onClick={() => setIsMobilePlayerOpen(true)}
                >
                    <img
                        src={currentTrack.thumbnail || "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=100"}
                        className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-white truncate text-sm">{currentTrack.title}</h4>
                        <p className="text-slate-400 text-xs truncate">{currentTrack.artist || 'Unknown Artist'}</p>
                    </div>
                    <div className="flex gap-2">
                        <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
                            <i className="fas fa-expand-alt"></i>
                        </button>
                    </div>
                </div>
            )}

        </AppShell>
    );
}
