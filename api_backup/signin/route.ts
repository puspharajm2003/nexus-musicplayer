import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (user) {
            const match = await bcrypt.compare(password, user.passwordHash);
            if (match) {
                return NextResponse.json({
                    success: true,
                    user: { id: user.id, username: user.username, email: user.email }
                });
            }
        }
        return NextResponse.json({ success: false, error: 'Invalid credentials' });
    } catch (err) {
        console.error('Login error:', err);
        return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
    }
}
