"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const index_1 = require("../index");
const router = express_1.default.Router();
// Get all students (with optional search)
router.get('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { search, isActive } = req.query;
    const where = {};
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
        const students = yield index_1.prisma.student.findMany({
            where,
            orderBy: { name: 'asc' }
        });
        res.json(students);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch students' });
    }
}));
// Get single student
router.get('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const student = yield index_1.prisma.student.findUnique({
            where: { id: Number(id) },
            include: {
                attendance: { orderBy: { date: 'desc' }, take: 30 },
                payments: { orderBy: [{ year: 'desc' }, { month: 'desc' }] }
            }
        });
        if (!student)
            return res.status(404).json({ error: 'Student not found' });
        res.json(student);
    }
    catch (error) {
        console.error('Error fetching student:', error);
        res.status(500).json({ error: 'Failed to fetch student', details: error });
    }
}));
// Create student
router.post('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, fatherName, motherName, dob, gender, mobile, email, addressPresent, addressPermanent, schoolName, shift, isActive, paymentReminderDay, whatsAppNo, parentMobile, aadharNo, monthlyFee, profilePicture } = req.body;
        console.log('Received Student Data:', req.body);
        const data = {
            name,
            mobile,
            isActive: Boolean(isActive)
        };
        if (fatherName)
            data.fatherName = fatherName;
        if (motherName)
            data.motherName = motherName;
        if (email)
            data.email = email;
        if (addressPresent)
            data.addressPresent = addressPresent;
        if (addressPermanent)
            data.addressPermanent = addressPermanent;
        if (schoolName)
            data.schoolName = schoolName;
        if (shift)
            data.shift = shift; // Now storing as string (JSON or comma-separated)
        if (gender)
            data.gender = gender;
        if (whatsAppNo)
            data.whatsAppNo = whatsAppNo;
        if (parentMobile)
            data.parentMobile = parentMobile;
        if (aadharNo)
            data.aadharNo = aadharNo;
        if (profilePicture)
            data.profilePicture = profilePicture;
        if (paymentReminderDay) {
            const day = parseInt(paymentReminderDay);
            if (!isNaN(day))
                data.paymentReminderDay = day;
        }
        if (monthlyFee) {
            const fee = parseInt(monthlyFee);
            if (!isNaN(fee))
                data.monthlyFee = fee;
        }
        if (dob) {
            const date = new Date(dob);
            if (!isNaN(date.getTime())) {
                data.dob = date;
            }
        }
        const student = yield index_1.prisma.student.create({
            data
        });
        res.status(201).json(student);
    }
    catch (error) {
        console.error('Create Student Error:', error);
        res.status(400).json({
            error: 'Failed to create student',
            details: error.message || String(error)
        });
    }
}));
// Update student
router.put('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const { name, fatherName, motherName, dob, gender, mobile, email, addressPresent, addressPermanent, schoolName, shift, isActive, paymentReminderDay, whatsAppNo, parentMobile, aadharNo, monthlyFee, profilePicture } = req.body;
        const data = {};
        if (name)
            data.name = name;
        if (fatherName)
            data.fatherName = fatherName;
        if (motherName)
            data.motherName = motherName;
        if (mobile)
            data.mobile = mobile;
        if (email)
            data.email = email;
        if (addressPresent)
            data.addressPresent = addressPresent;
        if (addressPermanent)
            data.addressPermanent = addressPermanent;
        if (schoolName)
            data.schoolName = schoolName;
        if (shift)
            data.shift = shift;
        if (gender)
            data.gender = gender;
        if (isActive !== undefined)
            data.isActive = Boolean(isActive);
        if (whatsAppNo)
            data.whatsAppNo = whatsAppNo;
        if (parentMobile)
            data.parentMobile = parentMobile;
        if (aadharNo)
            data.aadharNo = aadharNo;
        if (profilePicture)
            data.profilePicture = profilePicture;
        if (paymentReminderDay) {
            const day = parseInt(paymentReminderDay);
            if (!isNaN(day))
                data.paymentReminderDay = day;
        }
        if (monthlyFee) {
            const fee = parseInt(monthlyFee);
            if (!isNaN(fee))
                data.monthlyFee = fee;
        }
        if (dob) {
            const date = new Date(dob);
            if (!isNaN(date.getTime())) {
                data.dob = date;
            }
        }
        const student = yield index_1.prisma.student.update({
            where: { id: Number(id) },
            data
        });
        res.json(student);
    }
    catch (error) {
        console.error('Update Student Error:', error);
        res.status(400).json({
            error: 'Failed to update student',
            details: error.message || String(error)
        });
    }
}));
// Toggle Active Status
router.patch('/:id/status', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { isActive } = req.body;
    try {
        const student = yield index_1.prisma.student.update({
            where: { id: Number(id) },
            data: { isActive: Boolean(isActive) }
        });
        res.json(student);
    }
    catch (error) {
        res.status(400).json({ error: 'Failed to update status' });
    }
}));
// Delete student
router.delete('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        yield index_1.prisma.student.delete({
            where: { id: Number(id) }
        });
        res.json({ message: 'Student deleted successfully' });
    }
    catch (error) {
        res.status(400).json({ error: 'Failed to delete student' });
    }
}));
exports.default = router;
