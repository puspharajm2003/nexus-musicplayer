export interface Song {
    id: number;
    title: string;
    artist?: string | null;
    url?: string | null;
    thumbnail?: string | null;
    duration?: string | null;
    source?: string | null;
    videoId?: string | null;
    userId?: number | null;
    user?: {
        username: string;
    } | null;
    createdAt: Date;
}

export interface User {
    id: number;
    username: string;
    email: string;
}

export interface PlayerState {
    currentTrack: Song | null;
    isPlaying: boolean;
    volume: number;
    progress: number;
    duration: number;
    isShuffled: boolean;
    repeatMode: 'none' | 'one' | 'all';
}
