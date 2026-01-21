import { prisma } from '@/lib/prisma';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'GET') {
        try {
            const songs = await prisma.song.findMany({
                orderBy: { createdAt: 'desc' }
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
