import { prisma } from '@/lib/prisma';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'GET') {
        const userId = req.query.userId ? parseInt(req.query.userId as string) : null;
        if (!userId) return res.status(400).json({ error: "User ID required" });

        try {
            const playlists = await prisma.playlist.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                include: { _count: { select: { songs: true } } }
            });
            return res.status(200).json(playlists);
        } catch (err) {
            return res.status(500).json({ error: 'Database error' });
        }
    } else if (req.method === 'POST') {
        try {
            const { name, userId } = req.body;
            if (!name || !userId) return res.status(400).json({ error: 'Missing name or userId' });

            const playlist = await prisma.playlist.create({
                data: { name, userId }
            });
            return res.status(200).json({ success: true, playlist });
        } catch (err) {
            return res.status(500).json({ error: 'Failed to create playlist' });
        }
    } else if (req.method === 'DELETE') {
        // Implement delete later if needed
    }

    return res.status(405).end();
}
