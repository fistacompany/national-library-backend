import express from 'express';
import { prisma } from '../index';

const router = express.Router();

// Get all payments (optional filters)
router.get('/', async (req, res) => {
    const { studentId, month, year } = req.query;

    const where: any = {};
    if (studentId) where.studentId = Number(studentId);
    if (month) where.month = Number(month);
    if (year) where.year = Number(year);

    try {
        const payments = await prisma.payment.findMany({
            where,
            include: { student: { select: { name: true, mobile: true } } },
            orderBy: { createdAt: 'desc' }
        });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch payments' });
    }
});

// Record a payment
router.post('/', async (req, res) => {
    const { studentId, month, year, amount, method, proofUrl } = req.body;

    try {
        // Check if already exists
        const existing = await prisma.payment.findFirst({
            where: { studentId, month, year }
        });

        if (existing) {
            return res.status(400).json({ error: 'Payment already recorded for this month' });
        }

        const payment = await prisma.payment.create({
            data: {
                studentId,
                month,
                year,
                amount,
                method,
                proofUrl,
                createdBy: 'Admin' // TODO: Get from auth
            }
        });

        // Log to audit
        await prisma.auditLog.create({
            data: {
                user: 'Admin',
                action: 'CREATE_PAYMENT',
                details: `Payment of ${amount} for Student ${studentId} (${month}/${year})`
            }
        });

        res.status(201).json(payment);
    } catch (error) {
        res.status(400).json({ error: 'Failed to record payment', details: error });
    }
});

// Delete payment
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body; // Reason is required

    if (!reason) return res.status(400).json({ error: 'Reason is required for deletion' });

    try {
        const payment = await prisma.payment.findUnique({ where: { id: Number(id) } });
        if (!payment) return res.status(404).json({ error: 'Payment not found' });

        await prisma.payment.delete({ where: { id: Number(id) } });

        // Log to audit
        await prisma.auditLog.create({
            data: {
                user: 'Admin',
                action: 'DELETE_PAYMENT',
                details: `Deleted payment ${id} for Student ${payment.studentId} (${payment.month}/${payment.year})`,
                reason
            }
        });

        res.json({ message: 'Payment deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete payment' });
    }
});

export default router;
