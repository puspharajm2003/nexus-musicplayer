import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'PUT') {
        res.setHeader('Allow', ['PUT']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    try {
        const { id, username, password, currentPassword } = req.body;

        if (!id) {
            return res.status(400).json({ success: false, error: 'User ID is required' });
        }

        // Fetch current user
        const user = await prisma.user.findUnique({ where: { id: parseInt(id) } });

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        const updateData: any = {};

        // Update Username
        if (username && username !== user.username) {
            // Check if taken
            const taken = await prisma.user.findUnique({ where: { username } });
            if (taken) {
                return res.status(400).json({ success: false, error: 'Username already taken' });
            }
            updateData.username = username;
        }

        // Update Password
        if (password) {
            // Verify current password first for security
            if (!currentPassword) {
                return res.status(400).json({ success: false, error: 'Current password is required to set a new one' });
            }
            const match = await bcrypt.compare(currentPassword, user.passwordHash);
            if (!match) {
                return res.status(401).json({ success: false, error: 'Incorrect current password' });
            }

            const salt = await bcrypt.genSalt(10);
            updateData.passwordHash = await bcrypt.hash(password, salt);
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ success: false, error: 'No changes provided' });
        }

        const updatedUser = await prisma.user.update({
            where: { id: parseInt(id) },
            data: updateData,
            select: { id: true, username: true, email: true } // Don't return hash
        });

        return res.status(200).json({ success: true, user: updatedUser });

    } catch (err) {
        console.error('Update user error:', err);
        return res.status(500).json({ success: false, error: 'Database error' });
    }
}
