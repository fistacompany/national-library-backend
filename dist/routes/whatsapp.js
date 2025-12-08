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
// Get WhatsApp Configuration
router.get('/config', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // @ts-ignore
        const configs = yield index_1.prisma.systemConfig.findMany({
            where: { key: { startsWith: 'whatsapp_' } }
        });
        const configObj = {};
        configs.forEach((c) => configObj[c.key] = c.value);
        // Mask API key
        if (configObj.whatsapp_api_key)
            configObj.whatsapp_api_key = '********';
        res.json(configObj);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch config' });
    }
}));
// Update WhatsApp Configuration
router.put('/config', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { apiKey, senderNumber, webhookUrl, isEnabled } = req.body;
    try {
        const updates = [];
        // @ts-ignore
        if (apiKey)
            updates.push(index_1.prisma.systemConfig.upsert({
                where: { key: 'whatsapp_api_key' },
                update: { value: apiKey },
                create: { key: 'whatsapp_api_key', value: apiKey }
            }));
        // @ts-ignore
        if (senderNumber)
            updates.push(index_1.prisma.systemConfig.upsert({
                where: { key: 'whatsapp_sender_number' },
                update: { value: senderNumber },
                create: { key: 'whatsapp_sender_number', value: senderNumber }
            }));
        // @ts-ignore
        if (webhookUrl)
            updates.push(index_1.prisma.systemConfig.upsert({
                where: { key: 'whatsapp_webhook_url' },
                update: { value: webhookUrl },
                create: { key: 'whatsapp_webhook_url', value: webhookUrl }
            }));
        // @ts-ignore
        if (isEnabled !== undefined)
            updates.push(index_1.prisma.systemConfig.upsert({
                where: { key: 'whatsapp_enabled' },
                update: { value: String(isEnabled) },
                create: { key: 'whatsapp_enabled', value: String(isEnabled) }
            }));
        yield index_1.prisma.$transaction(updates);
        res.json({ message: 'Configuration updated successfully' });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update configuration' });
    }
}));
// Get Template
router.get('/template', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // @ts-ignore
        const messageTemplate = yield index_1.prisma.systemConfig.findUnique({
            where: { key: 'whatsapp_template_message' }
        });
        // @ts-ignore
        const qrCode = yield index_1.prisma.systemConfig.findUnique({
            where: { key: 'whatsapp_template_qr_code' }
        });
        res.json({
            message: (messageTemplate === null || messageTemplate === void 0 ? void 0 : messageTemplate.value) || '',
            qrCode: (qrCode === null || qrCode === void 0 ? void 0 : qrCode.value) || null
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch template' });
    }
}));
// Update Template
router.put('/template', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { message, qrCode } = req.body;
    try {
        const updates = [];
        // @ts-ignore
        if (message !== undefined)
            updates.push(index_1.prisma.systemConfig.upsert({
                where: { key: 'whatsapp_template_message' },
                update: { value: message },
                create: { key: 'whatsapp_template_message', value: message }
            }));
        // @ts-ignore
        if (qrCode !== undefined)
            updates.push(index_1.prisma.systemConfig.upsert({
                where: { key: 'whatsapp_template_qr_code' },
                update: { value: qrCode || '' },
                create: { key: 'whatsapp_template_qr_code', value: qrCode || '' }
            }));
        yield index_1.prisma.$transaction(updates);
        res.json({ message: 'Template updated successfully' });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update template' });
    }
}));
// Get Monthly Fee
router.get('/monthly-fee', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // @ts-ignore
        const fee = yield index_1.prisma.systemConfig.findUnique({
            where: { key: 'monthly_fee' }
        });
        res.json({ monthlyFee: (fee === null || fee === void 0 ? void 0 : fee.value) ? Number(fee.value) : 0 });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch monthly fee' });
    }
}));
// Update Monthly Fee
router.put('/monthly-fee', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { monthlyFee } = req.body;
    try {
        // @ts-ignore
        yield index_1.prisma.systemConfig.upsert({
            where: { key: 'monthly_fee' },
            update: { value: String(monthlyFee) },
            create: { key: 'monthly_fee', value: String(monthlyFee) }
        });
        res.json({ message: 'Monthly fee updated successfully' });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to update monthly fee' });
    }
}));
// Mark Message as Sent
router.post('/mark-sent', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { studentId } = req.body;
    if (!studentId)
        return res.status(400).json({ error: 'Student ID required' });
    try {
        yield index_1.prisma.whatsAppLog.create({
            data: {
                studentId: Number(studentId),
                message: 'Manual reminder sent via WhatsApp Web',
                status: 'SENT',
                templateUsed: 'manual_overdue'
            }
        });
        res.json({ message: 'Message marked as sent' });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to mark message as sent' });
    }
}));
// Get Students Who Received Messages Today
router.get('/sent-today', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const logs = yield index_1.prisma.whatsAppLog.findMany({
            where: {
                sentAt: {
                    gte: today
                },
                status: 'SENT'
            },
            select: {
                studentId: true,
                sentAt: true
            },
            orderBy: {
                sentAt: 'desc'
            }
        });
        // Group by studentId, keep latest
        const sentMap = {};
        logs.forEach(log => {
            if (!sentMap[log.studentId]) {
                sentMap[log.studentId] = log.sentAt;
            }
        });
        res.json(sentMap);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch sent messages' });
    }
}));
exports.default = router;
