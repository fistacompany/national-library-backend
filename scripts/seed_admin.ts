import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const username = 'admin';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.upsert({
        where: { username },
        update: {},
        create: {
            username,
            password: hashedPassword,
            role: 'ADMIN'
        }
    });

    console.log(`Admin user created/verified: ${user.username}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
