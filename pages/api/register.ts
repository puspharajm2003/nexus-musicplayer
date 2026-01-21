import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', ['POST']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    try {
        const { username, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                username,
                email,
                passwordHash: hashedPassword
            },
            select: {
                id: true,
                username: true,
                email: true
            }
        });

        return res.status(200).json({ success: true, user });
    } catch (err: any) {
        console.error('Signup error:', err);
        if (err.code === 'P2002') { // Prisma unique constraint violation
            return res.status(400).json({ success: false, error: 'Username or Email already exists' });
        }
        return res.status(500).json({ success: false, error: 'Database error' });
    }
}
