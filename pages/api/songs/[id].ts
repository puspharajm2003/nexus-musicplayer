import { prisma } from '@/lib/prisma';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { id } = req.query;

    if (req.method === 'DELETE') {
        try {
            await prisma.song.delete({
                where: { id: Number(id) }
            });
            return res.status(200).json({ success: true });
        } catch (err) {
            console.error('Delete song error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
    } else {
        res.setHeader('Allow', ['DELETE']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
}
