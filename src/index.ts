import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import studentRoutes from './routes/students';
import attendanceRoutes from './routes/attendance';
import paymentRoutes from './routes/payments';
import whatsappRoutes from './routes/whatsapp';
import dashboardRoutes from './routes/dashboard';
import authRoutes from './routes/auth';
import { authenticateToken } from './middleware/auth';
import { ensureAdminExists } from './utils/ensureAdmin';
import { seedDemoStudent } from './utils/seedDemoStudent';

dotenv.config();

export const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Public Routes
app.use('/api/auth', authRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Backend is running!' });
});


// Protected Routes
app.use('/api/students', authenticateToken, studentRoutes);
app.use('/api/attendance', authenticateToken, attendanceRoutes);
app.use('/api/payments', authenticateToken, paymentRoutes);
app.use('/api/whatsapp', authenticateToken, whatsappRoutes);
app.use('/api/dashboard', authenticateToken, dashboardRoutes);

// Initialize server
async function startServer() {
    try {
        console.log('Initializing server...');

        // Ensure admin user exists (for Render free tier - no shell access)
        await ensureAdminExists();

        // Seed demo student for testing overdue payments
        await seedDemoStudent();

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
