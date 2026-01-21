import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', ['POST']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            console.log('Signin attempt failed: Missing email or password');
            return res.status(400).json({ success: false, error: 'Email and password are required' });
        }

        console.log(`Attempting login for: ${email}`);

        const user = await prisma.user.findFirst({
            where: {
                email: {
                    equals: email,
                    mode: 'insensitive'
                }
            }
        });

        if (user) {
            console.log(`User found: ${user.username} (ID: ${user.id})`);
            console.log(`Stored Hash: ${user.passwordHash.substring(0, 10)}...`);

            const match = await bcrypt.compare(password, user.passwordHash);
            console.log(`Password match result: ${match}`);

            if (match) {
                return res.status(200).json({
                    success: true,
                    user: { id: user.id, username: user.username, email: user.email }
                });
            } else {
                console.log('Password comparison failed.');
            }
        } else {
            console.log('User not found in database.');
        }
        return res.status(401).json({ success: false, error: 'Invalid credentials' });
    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ success: false, error: 'Database error' });
    }
}
