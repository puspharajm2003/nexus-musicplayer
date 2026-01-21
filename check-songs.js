const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const users = await prisma.user.findMany();
        console.log('--- Users ---');
        users.forEach(u => console.log(`${u.id}: ${u.username} (${u.email})`));

        const songs = await prisma.song.findMany();
        console.log('\n--- Songs ---');
        if (songs.length === 0) {
            console.log("No songs found in the database.");
        } else {
            songs.forEach(s => console.log(`[ID: ${s.id}] Title: ${s.title}, UserID: ${s.userId}, Source: ${s.source}`));
        }

    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
