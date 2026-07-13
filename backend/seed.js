const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function generateMasterAdmin() {
    try {
        console.log('Starting database seeding process...');

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash('aleco#321!', saltRounds);

        const adminAccount = await prisma.admin.upsert({
            where: { username: 'admin '},
            update: {}, // if the username exist, there will be no update or overwrite.
            create: {
                username: 'admin',
                password: hashedPassword
            },

        });

        console.log(`Master Admin created with username: ${adminAccount.username}`);
    } catch (err) {
        console.log('Failed to seed database: ', err);
    } finally {
        await prisma.$disconnect();
    }
}

generateMasterAdmin();