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
// Get daily attendance (reset daily logic handled by frontend query or separate job, 
// but here we just fetch by date)
router.get('/daily', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { date } = req.query; // YYYY-MM-DD
    if (!date)
        return res.status(400).json({ error: 'Date is required' });
    const targetDate = new Date(String(date));
    try {
        // Get all active students
        const students = yield index_1.prisma.student.findMany({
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
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch attendance' });
    }
}));
// Mark attendance (Bulk or Single)
router.post('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { date, records } = req.body; // records: [{ studentId, status }]
    if (!date || !records)
        return res.status(400).json({ error: 'Invalid data' });
    const targetDate = new Date(date);
    try {
        // Transaction to update multiple
        const operations = records.map((r) => index_1.prisma.attendance.upsert({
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
        }));
        yield index_1.prisma.$transaction(operations);
        res.json({ message: 'Attendance updated' });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update attendance', details: error });
    }
}));
// Get student history
router.get('/student/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const history = yield index_1.prisma.attendance.findMany({
            where: { studentId: Number(id) },
            orderBy: { date: 'desc' }
        });
        res.json(history);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch history' });
    }
}));
exports.default = router;
