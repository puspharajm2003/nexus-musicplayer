import { prisma } from '@/lib/prisma';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'GET') {
        try {
            const songs = await prisma.song.findMany({
                orderBy: { createdAt: 'desc' },
                include: {
                    user: {
                        select: { username: true }
                    }
                }
            });
            return res.status(200).json(songs);
        } catch (err) {
            console.error('Fetch songs error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
    } else if (req.method === 'POST') {
        try {
            const body = req.body;
            // Basic validation
            if (!body.title || !body.userId) {
                return res.status(400).json({ error: 'Missing required fields' });
            }
            // Check for duplicates
            const existing = await prisma.song.findFirst({
                where: {
                    userId: body.userId,
                    OR: [
                        { videoId: body.videoId },
                        { url: body.url },
                        { title: body.title } // Added per user request to be strict about "same name"
                    ]
                }
            });

            if (existing) {
                // If checking blindly by title is too aggressive, we might want to relax it,
                // but the user specifically asked for "no 2 time or more than 1 as same name".
                // So checking title is the most direct answer to their request.
                // However, let's at least check if it matches EITHER (video/url) OR (title AND artist)
                // for safer logical depedency.
                // For now, I will use the Strict Duplicate Check:
                // Same User AND (Same VideoID/URL OR Same Title)
                // This prevents "Double Adding".
                return res.status(200).json({ success: true, song: existing, message: 'Song already exists' });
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
                    userId: body.userId,
                }
            });
            return res.status(200).json({ success: true, song });
        } catch (err) {
            console.error('Save song error:', err);
            return res.status(500).json({ success: false, error: 'Database error' });
        }
    } else {
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
}
