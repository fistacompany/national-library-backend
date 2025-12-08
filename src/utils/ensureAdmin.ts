import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function ensureAdminExists() {
    try {
        // Check if admin user exists
        const existingAdmin = await prisma.user.findUnique({
            where: { username: 'admin' }
        });

        if (existingAdmin) {
            console.log('✓ Admin user already exists');
            return;
        }

        // Create admin user
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await prisma.user.create({
            data: {
                username: 'admin',
                password: hashedPassword,
                role: 'ADMIN'
            }
        });

        console.log('✓ Admin user created successfully!');
        console.log('  Username: admin');
        console.log('  Password: admin123');
        console.log('  IMPORTANT: Change this password after first login!');
    } catch (error) {
        console.error('Error ensuring admin exists:', error);
        // Don't throw - let the app continue even if admin creation fails
    }
}

// Only run if called directly (not imported)
if (import.meta.url === `file://${process.argv[1]}`) {
    ensureAdminExists()
        .then(() => {
            console.log('Done!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Fatal error:', error);
            process.exit(1);
        });
}
