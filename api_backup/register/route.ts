import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { username, email, password } = await request.json();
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

        return NextResponse.json({ success: true, user });
    } catch (err: any) {
        console.error('Signup error:', err);
        if (err.code === 'P2002') { // Prisma unique constraint violation
            return NextResponse.json({ success: false, error: 'Username or Email already exists' });
        }
        return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
    }
}
