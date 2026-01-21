import { Song } from '@/types';

export const saveSong = async (songData: Partial<Song>): Promise<{ success: boolean; error?: string; message?: string }> => {
    try {
        const res = await fetch('/api/songs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(songData)
        });
        return await res.json();
    } catch (e: any) {
        return { success: false, error: e.message };
    }
};

export const getCommunityTracks = async (): Promise<Song[]> => {
    const res = await fetch('/api/songs');
    if (!res.ok) throw new Error('Failed to fetch songs');
    return await res.json();
};
