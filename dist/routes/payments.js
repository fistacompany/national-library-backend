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
// Get all payments (optional filters)
router.get('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { studentId, month, year } = req.query;
    const where = {};
    if (studentId)
        where.studentId = Number(studentId);
    if (month)
        where.month = Number(month);
    if (year)
        where.year = Number(year);
    try {
        const payments = yield index_1.prisma.payment.findMany({
            where,
            include: { student: { select: { name: true, mobile: true } } },
            orderBy: { createdAt: 'desc' }
        });
        res.json(payments);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch payments' });
    }
}));
// Record a payment
router.post('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { studentId, month, year, amount, method, proofUrl } = req.body;
    try {
        // Check if already exists
        const existing = yield index_1.prisma.payment.findFirst({
            where: { studentId, month, year }
        });
        if (existing) {
            return res.status(400).json({ error: 'Payment already recorded for this month' });
        }
        const payment = yield index_1.prisma.payment.create({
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
        yield index_1.prisma.auditLog.create({
            data: {
                user: 'Admin',
                action: 'CREATE_PAYMENT',
                details: `Payment of ${amount} for Student ${studentId} (${month}/${year})`
            }
        });
        res.status(201).json(payment);
    }
    catch (error) {
        res.status(400).json({ error: 'Failed to record payment', details: error });
    }
}));
// Delete payment
router.delete('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { reason } = req.body; // Reason is required
    if (!reason)
        return res.status(400).json({ error: 'Reason is required for deletion' });
    try {
        const payment = yield index_1.prisma.payment.findUnique({ where: { id: Number(id) } });
        if (!payment)
            return res.status(404).json({ error: 'Payment not found' });
        yield index_1.prisma.payment.delete({ where: { id: Number(id) } });
        // Log to audit
        yield index_1.prisma.auditLog.create({
            data: {
                user: 'Admin',
                action: 'DELETE_PAYMENT',
                details: `Deleted payment ${id} for Student ${payment.studentId} (${payment.month}/${payment.year})`,
                reason
            }
        });
        res.json({ message: 'Payment deleted' });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to delete payment' });
    }
}));
exports.default = router;
