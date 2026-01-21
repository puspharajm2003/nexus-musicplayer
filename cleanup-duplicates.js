const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        console.log('Starting duplicate cleanup...');
        const songs = await prisma.song.findMany({
            orderBy: { createdAt: 'asc' } // Keep the oldest, delete newer duplicates
        });

        const uniqueMap = new Map();
        const toDelete = [];

        for (const song of songs) {
            // Create a unique key based on title and url (or videoId if youtube)
            // This ensures we only delete actual duplicates, not different songs with same title
            const key = `${song.title}-${song.url || song.videoId || 'local'}`;

            if (uniqueMap.has(key)) {
                toDelete.push(song.id);
                console.log(`Found duplicate: "${song.title}" (ID: ${song.id}) - will be deleted.`);
            } else {
                uniqueMap.set(key, song.id);
            }
        }

        if (toDelete.length > 0) {
            console.log(`Deleting ${toDelete.length} duplicate songs...`);
            await prisma.song.deleteMany({
                where: {
                    id: {
                        in: toDelete
                    }
                }
            });
            console.log('Cleanup complete.');
        } else {
            console.log('No duplicates found.');
        }

    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
