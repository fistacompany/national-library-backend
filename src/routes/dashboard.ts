import express from 'express';
import { prisma } from '../index';

const router = express.Router();

router.get('/stats', async (req, res) => {
    const { month, year } = req.query;

    const now = new Date();
    const currentMonth = month ? Number(month) : now.getMonth() + 1;
    const currentYear = year ? Number(year) : now.getFullYear();

    try {
        const activeCount = await prisma.student.count({ where: { isActive: true } });
        const inactiveCount = await prisma.student.count({ where: { isActive: false } });

        // Payments - Only from ACTIVE students
        const payments = await prisma.payment.aggregate({
            where: {
                month: currentMonth,
                year: currentYear,
                student: { isActive: true }
            },
            _sum: { amount: true },
            _count: true
        });

        // Today's payments - Only from ACTIVE students
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const todayPayments = await prisma.payment.aggregate({
            where: {
                createdAt: {
                    gte: todayStart,
                    lte: todayEnd
                },
                student: { isActive: true }
            },
            _sum: { amount: true }
        });

        // Attendance - Only ACTIVE students
        let presentCount = 0;
        let absentCount = 0;

        if (!month || (Number(month) === now.getMonth() + 1 && Number(year) === now.getFullYear())) {
            const today = new Date();
            today.setUTCHours(0, 0, 0, 0);

            presentCount = await prisma.attendance.count({
                where: {
                    date: today,
                    status: 'PRESENT',
                    student: { isActive: true }
                }
            });
            absentCount = activeCount - presentCount;
        } else {
            const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
            const endOfMonth = new Date(currentYear, currentMonth, 0);

            presentCount = await prisma.attendance.count({
                where: {
                    date: { gte: startOfMonth, lte: endOfMonth },
                    status: 'PRESENT',
                    student: { isActive: true }
                }
            });
            absentCount = 0;
        }

        res.json({
            activeMembers: activeCount,
            inactiveMembers: inactiveCount,
            paymentsCollectedMonth: payments._sum.amount || 0,
            paymentsCountMonth: payments._count,
            paymentsCollectedToday: todayPayments._sum.amount || 0,
            attendance: {
                present: presentCount,
                absent: absentCount
            },
            meta: {
                month: currentMonth,
                year: currentYear
            }
        });

    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch dashboard stats', details: error });
    }
});

// Payment Details - Today
router.get('/payments/today', async (req, res) => {
    try {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const payments = await prisma.payment.findMany({
            where: {
                createdAt: {
                    gte: todayStart,
                    lte: todayEnd
                },
                student: { isActive: true }
            },
            include: {
                student: {
                    select: {
                        id: true,
                        name: true,
                        mobile: true,

                        email: true,
                        shift: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(payments);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch today\'s payments' });
    }
});

// Payment Details - This Month
router.get('/payments/month', async (req, res) => {
    try {
        const { month, year } = req.query;
        const now = new Date();
        const currentMonth = month ? Number(month) : now.getMonth() + 1;
        const currentYear = year ? Number(year) : now.getFullYear();

        const payments = await prisma.payment.findMany({
            where: {
                month: currentMonth,
                year: currentYear,
                student: { isActive: true }
            },
            include: {
                student: {
                    select: {
                        id: true,
                        name: true,
                        mobile: true,

                        email: true,
                        shift: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(payments);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch monthly payments' });
    }
});

// Overdue Details Endpoint (Enhanced)
router.get('/overdue', async (req, res) => {
    try {
        const students = await prisma.student.findMany({
            where: { isActive: true },
            include: { payments: true }
        });

        // Get monthly fee from config
        // @ts-ignore
        const monthlyFeeConfig = await prisma.systemConfig.findUnique({
            where: { key: 'monthly_fee' }
        });
        const monthlyFee = monthlyFeeConfig?.value ? Number(monthlyFeeConfig.value) : 500;

        // Get messages sent today
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const sentToday = await prisma.whatsAppLog.findMany({
            where: {
                sentAt: { gte: today },
                status: 'SENT'
            },
            select: {
                studentId: true,
                sentAt: true
            }
        });

        const sentMap: any = {};
        sentToday.forEach(log => {
            if (!sentMap[log.studentId] || log.sentAt > sentMap[log.studentId]) {
                sentMap[log.studentId] = log.sentAt;
            }
        });

        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        const overdueList: any[] = [];

        students.forEach(student => {
            const overdueMonths: any[] = [];

            // Check last 12 months
            for (let i = 0; i < 12; i++) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const m = d.getMonth() + 1;
                const y = d.getFullYear();

                // Skip future months
                if (y > currentYear || (y === currentYear && m > currentMonth)) continue;
                // Skip months before student joined
                if (d < student.createdAt) continue;

                const paid = student.payments.some(p => p.month === m && p.year === y);
                if (!paid) {
                    const dueDay = student.paymentReminderDay || 1;
                    const dueDate = new Date(y, m - 1, dueDay);

                    if (now > dueDate) {
                        const monthName = new Date(y, m - 1).toLocaleString('default', { month: 'long' });
                        overdueMonths.push({
                            month: m,
                            year: y,
                            monthName: `${monthName} ${y}`
                        });
                    }
                }
            }

            if (overdueMonths.length > 0) {
                const overdueDuration = overdueMonths.length;
                const totalDue = monthlyFee * overdueDuration;
                const messageSentAt = sentMap[student.id];

                overdueList.push({
                    id: student.id,
                    name: student.name,
                    mobile: student.mobile,
                    whatsAppNo: student.whatsAppNo,
                    paymentReminderDay: student.paymentReminderDay || 1,
                    overdueMonths: overdueMonths.reverse(), // Most recent first
                    overdueDuration,
                    monthlyFee,
                    totalDue,
                    messageSentToday: !!messageSentAt,
                    messageSentAt: messageSentAt ? messageSentAt.toISOString() : null
                });
            }
        });

        res.json(overdueList);

    } catch (error) {
        console.error('Overdue fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch overdue' });
    }
});

export default router;
