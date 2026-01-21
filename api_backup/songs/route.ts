import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
    try {
        const songs = await prisma.song.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(songs);
    } catch (err) {
        console.error('Fetch songs error:', err);
        return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        // Basic validation
        if (!body.title || !body.userId) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const song = await prisma.song.create({
            data: {
                title: body.title,
                artist: body.artist,
                url: body.url,
                thumbnail: body.thumbnail,
                duration: body.duration,
                source: body.source || 'local',
                videoId: body.videoId,
                userId: body.userId, // Link to user
                // If using playlists, connect here
            }
        });
        return NextResponse.json({ success: true, song });
    } catch (err) {
        console.error('Save song error:', err);
        return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
    }
}
