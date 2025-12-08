import express from 'express';
import { prisma } from '../index';

const router = express.Router();

// Get all students (with optional search)
router.get('/', async (req, res) => {
    const { search, isActive } = req.query;

    const where: any = {};

    if (search) {
        where.OR = [
            { name: { contains: String(search) } },
            { mobile: { contains: String(search) } }
        ];
    }

    if (isActive !== undefined) {
        where.isActive = isActive === 'true';
    }

    try {
        const students = await prisma.student.findMany({
            where,
            orderBy: { name: 'asc' }
        });
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});

// Get single student
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const student = await prisma.student.findUnique({
            where: { id: Number(id) },
            include: {
                attendance: { orderBy: { date: 'desc' }, take: 30 },
                payments: { orderBy: [{ year: 'desc' }, { month: 'desc' }] }
            }
        });
        if (!student) return res.status(404).json({ error: 'Student not found' });
        res.json(student);
    } catch (error) {
        console.error('Error fetching student:', error);
        res.status(500).json({ error: 'Failed to fetch student', details: error });
    }
});

// Create student
router.post('/', async (req, res) => {
    try {
        const {
            name, fatherName, motherName, dob, gender,
            mobile, email, addressPresent, addressPermanent,
            schoolName, shift, isActive, paymentReminderDay,
            whatsAppNo, parentMobile, aadharNo, monthlyFee, profilePicture
        } = req.body;

        console.log('Received Student Data:', req.body);

        const data: any = {
            name,
            mobile,
            isActive: Boolean(isActive)
        };

        if (fatherName) data.fatherName = fatherName;
        if (motherName) data.motherName = motherName;
        if (email) data.email = email;
        if (addressPresent) data.addressPresent = addressPresent;
        if (addressPermanent) data.addressPermanent = addressPermanent;
        if (schoolName) data.schoolName = schoolName;
        if (shift) data.shift = shift; // Now storing as string (JSON or comma-separated)
        if (gender) data.gender = gender;
        if (whatsAppNo) data.whatsAppNo = whatsAppNo;
        if (parentMobile) data.parentMobile = parentMobile;
        if (aadharNo) data.aadharNo = aadharNo;
        if (profilePicture) data.profilePicture = profilePicture;

        if (paymentReminderDay) {
            const day = parseInt(paymentReminderDay);
            if (!isNaN(day)) data.paymentReminderDay = day;
        }

        if (monthlyFee) {
            const fee = parseInt(monthlyFee);
            if (!isNaN(fee)) data.monthlyFee = fee;
        }

        if (dob) {
            const date = new Date(dob);
            if (!isNaN(date.getTime())) {
                data.dob = date;
            }
        }

        const student = await prisma.student.create({
            data
        });
        res.status(201).json(student);
    } catch (error: any) {
        console.error('Create Student Error:', error);
        res.status(400).json({
            error: 'Failed to create student',
            details: error.message || String(error)
        });
    }
});

// Update student
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const {
            name, fatherName, motherName, dob, gender,
            mobile, email, addressPresent, addressPermanent,
            schoolName, shift, isActive, paymentReminderDay,
            whatsAppNo, parentMobile, aadharNo, monthlyFee, profilePicture
        } = req.body;

        const data: any = {};

        if (name) data.name = name;
        if (fatherName) data.fatherName = fatherName;
        if (motherName) data.motherName = motherName;
        if (mobile) data.mobile = mobile;
        if (email) data.email = email;
        if (addressPresent) data.addressPresent = addressPresent;
        if (addressPermanent) data.addressPermanent = addressPermanent;
        if (schoolName) data.schoolName = schoolName;
        if (shift) data.shift = shift;
        if (gender) data.gender = gender;
        if (isActive !== undefined) data.isActive = Boolean(isActive);
        if (whatsAppNo) data.whatsAppNo = whatsAppNo;
        if (parentMobile) data.parentMobile = parentMobile;
        if (aadharNo) data.aadharNo = aadharNo;
        if (profilePicture) data.profilePicture = profilePicture;

        if (paymentReminderDay) {
            const day = parseInt(paymentReminderDay);
            if (!isNaN(day)) data.paymentReminderDay = day;
        }

        if (monthlyFee) {
            const fee = parseInt(monthlyFee);
            if (!isNaN(fee)) data.monthlyFee = fee;
        }

        if (dob) {
            const date = new Date(dob);
            if (!isNaN(date.getTime())) {
                data.dob = date;
            }
        }

        const student = await prisma.student.update({
            where: { id: Number(id) },
            data
        });
        res.json(student);
    } catch (error: any) {
        console.error('Update Student Error:', error);
        res.status(400).json({
            error: 'Failed to update student',
            details: error.message || String(error)
        });
    }
});

// Toggle Active Status
router.patch('/:id/status', async (req, res) => {
    const { id } = req.params;
    const { isActive } = req.body;

    try {
        const student = await prisma.student.update({
            where: { id: Number(id) },
            data: { isActive: Boolean(isActive) }
        });
        res.json(student);
    } catch (error) {
        res.status(400).json({ error: 'Failed to update status' });
    }
});

// Delete student
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await prisma.student.delete({
            where: { id: Number(id) }
        });
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(400).json({ error: 'Failed to delete student' });
    }
});

export default router;
