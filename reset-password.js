const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
    const email = 'Puspharaj.m2003@gmail.com';
    const newPassword = '123456';

    try {
        console.log(`Resetting password for ${email}...`);

        // Hash password
        const passwordHash = await bcrypt.hash(newPassword, 10);

        // Update user
        const user = await prisma.user.update({
            where: { email },
            data: { passwordHash }
        });

        console.log(`Success! Password for ${user.username} has been reset to: ${newPassword}`);
    } catch (e) {
        console.error('Error updating password:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
