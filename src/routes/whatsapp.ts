import express from 'express';
import { prisma } from '../index';

const router = express.Router();

// Get WhatsApp Configuration
router.get('/config', async (req, res) => {
    try {
        // @ts-ignore
        const configs = await prisma.systemConfig.findMany({
            where: { key: { startsWith: 'whatsapp_' } }
        });

        const configObj: any = {};
        configs.forEach((c: any) => configObj[c.key] = c.value);

        // Mask API key
        if (configObj.whatsapp_api_key) configObj.whatsapp_api_key = '********';

        res.json(configObj);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch config' });
    }
});

// Update WhatsApp Configuration
router.put('/config', async (req, res) => {
    const { apiKey, senderNumber, webhookUrl, isEnabled } = req.body;

    try {
        const updates = [];
        // @ts-ignore
        if (apiKey) updates.push(prisma.systemConfig.upsert({
            where: { key: 'whatsapp_api_key' },
            update: { value: apiKey },
            create: { key: 'whatsapp_api_key', value: apiKey }
        }));
        // @ts-ignore
        if (senderNumber) updates.push(prisma.systemConfig.upsert({
            where: { key: 'whatsapp_sender_number' },
            update: { value: senderNumber },
            create: { key: 'whatsapp_sender_number', value: senderNumber }
        }));
        // @ts-ignore
        if (webhookUrl) updates.push(prisma.systemConfig.upsert({
            where: { key: 'whatsapp_webhook_url' },
            update: { value: webhookUrl },
            create: { key: 'whatsapp_webhook_url', value: webhookUrl }
        }));
        // @ts-ignore
        if (isEnabled !== undefined) updates.push(prisma.systemConfig.upsert({
            where: { key: 'whatsapp_enabled' },
            update: { value: String(isEnabled) },
            create: { key: 'whatsapp_enabled', value: String(isEnabled) }
        }));

        await prisma.$transaction(updates);
        res.json({ message: 'Configuration updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update configuration' });
    }
});

// Get Template
router.get('/template', async (req, res) => {
    try {
        // @ts-ignore
        const messageTemplate = await prisma.systemConfig.findUnique({
            where: { key: 'whatsapp_template_message' }
        });
        // @ts-ignore
        const qrCode = await prisma.systemConfig.findUnique({
            where: { key: 'whatsapp_template_qr_code' }
        });

        res.json({
            message: messageTemplate?.value || '',
            qrCode: qrCode?.value || null
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch template' });
    }
});

// Update Template
router.put('/template', async (req, res) => {
    const { message, qrCode } = req.body;

    try {
        const updates = [];
        // @ts-ignore
        if (message !== undefined) updates.push(prisma.systemConfig.upsert({
            where: { key: 'whatsapp_template_message' },
            update: { value: message },
            create: { key: 'whatsapp_template_message', value: message }
        }));
        // @ts-ignore
        if (qrCode !== undefined) updates.push(prisma.systemConfig.upsert({
            where: { key: 'whatsapp_template_qr_code' },
            update: { value: qrCode || '' },
            create: { key: 'whatsapp_template_qr_code', value: qrCode || '' }
        }));

        await prisma.$transaction(updates);
        res.json({ message: 'Template updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update template' });
    }
});

// Get Monthly Fee
router.get('/monthly-fee', async (req, res) => {
    try {
        // @ts-ignore
        const fee = await prisma.systemConfig.findUnique({
            where: { key: 'monthly_fee' }
        });
        res.json({ monthlyFee: fee?.value ? Number(fee.value) : 0 });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch monthly fee' });
    }
});

// Update Monthly Fee
router.put('/monthly-fee', async (req, res) => {
    const { monthlyFee } = req.body;

    try {
        // @ts-ignore
        await prisma.systemConfig.upsert({
            where: { key: 'monthly_fee' },
            update: { value: String(monthlyFee) },
            create: { key: 'monthly_fee', value: String(monthlyFee) }
        });
        res.json({ message: 'Monthly fee updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update monthly fee' });
    }
});

// Mark Message as Sent
router.post('/mark-sent', async (req, res) => {
    const { studentId } = req.body;

    if (!studentId) return res.status(400).json({ error: 'Student ID required' });

    try {
        await prisma.whatsAppLog.create({
            data: {
                studentId: Number(studentId),
                message: 'Manual reminder sent via WhatsApp Web',
                status: 'SENT',
                templateUsed: 'manual_overdue'
            }
        });

        res.json({ message: 'Message marked as sent' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to mark message as sent' });
    }
});

// Get Students Who Received Messages Today
router.get('/sent-today', async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const logs = await prisma.whatsAppLog.findMany({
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
        const sentMap: any = {};
        logs.forEach(log => {
            if (!sentMap[log.studentId]) {
                sentMap[log.studentId] = log.sentAt;
            }
        });

        res.json(sentMap);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch sent messages' });
    }
});

export default router;
