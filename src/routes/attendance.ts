import express from 'express';
import { prisma } from '../index';

const router = express.Router();

// Get daily attendance (reset daily logic handled by frontend query or separate job, 
// but here we just fetch by date)
router.get('/daily', async (req, res) => {
    const { date } = req.query; // YYYY-MM-DD

    if (!date) return res.status(400).json({ error: 'Date is required' });

    const targetDate = new Date(String(date));

    try {
        // Get all active students
        const students = await prisma.student.findMany({
            where: { isActive: true },
            include: {
                attendance: {
                    where: {
                        date: targetDate
                    }
                }
            },
            orderBy: { name: 'asc' }
        });

        // Map to a simpler structure
        const result = students.map(s => ({
            studentId: s.id,
            name: s.name,
            mobile: s.mobile,
            status: s.attendance.length > 0 ? s.attendance[0].status : 'ABSENT' // Default Absent
        }));

        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch attendance' });
    }
});

// Mark attendance (Bulk or Single)
router.post('/', async (req, res) => {
    const { date, records } = req.body; // records: [{ studentId, status }]

    if (!date || !records) return res.status(400).json({ error: 'Invalid data' });

    const targetDate = new Date(date);

    try {
        // Transaction to update multiple
        const operations = records.map((r: any) =>
            prisma.attendance.upsert({
                where: {
                    studentId_date: {
                        studentId: r.studentId,
                        date: targetDate
                    }
                },
                update: { status: r.status },
                create: {
                    studentId: r.studentId,
                    date: targetDate,
                    status: r.status
                }
            })
        );

        await prisma.$transaction(operations);
        res.json({ message: 'Attendance updated' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update attendance', details: error });
    }
});

// Get student history
router.get('/student/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const history = await prisma.attendance.findMany({
            where: { studentId: Number(id) },
            orderBy: { date: 'desc' }
        });
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

export default router;
