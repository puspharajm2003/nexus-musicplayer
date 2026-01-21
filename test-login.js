const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function testLogin() {
    const email = 'puspharaj.m2003@gmail.com'; // Testing case-insensitivity
    const password = '123456';

    try {
        console.log(`Testing login logic for: ${email}`);

        // 1. Find User
        const user = await prisma.user.findFirst({
            where: {
                email: {
                    equals: email,
                    mode: 'insensitive'
                }
            }
        });

        if (!user) {
            console.log('User NOT found.');
            return;
        }

        console.log(`User found: ${user.username}`);
        console.log(`Stored Hash: ${user.passwordHash}`);

        // 2. Compare Password
        const match = await bcrypt.compare(password, user.passwordHash);
        console.log(`Password '123456' match result: ${match}`);

        if (match) {
            console.log('LOGIN SUCCESSFUL (Logic verified)');
        } else {
            console.log('LOGIN FAILED (Bcrypt mismatch)');
        }

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

testLogin();
