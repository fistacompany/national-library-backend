"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const client_1 = require("@prisma/client");
const students_1 = __importDefault(require("./routes/students"));
const attendance_1 = __importDefault(require("./routes/attendance"));
const payments_1 = __importDefault(require("./routes/payments"));
const whatsapp_1 = __importDefault(require("./routes/whatsapp"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const auth_1 = __importDefault(require("./routes/auth"));
const auth_2 = require("./middleware/auth");
dotenv_1.default.config();
exports.prisma = new client_1.PrismaClient();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Public Routes
app.use('/api/auth', auth_1.default);
// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Backend is running!' });
});
// Protected Routes
app.use('/api/students', auth_2.authenticateToken, students_1.default);
app.use('/api/attendance', auth_2.authenticateToken, attendance_1.default);
app.use('/api/payments', auth_2.authenticateToken, payments_1.default);
app.use('/api/whatsapp', auth_2.authenticateToken, whatsapp_1.default);
app.use('/api/dashboard', auth_2.authenticateToken, dashboard_1.default);
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
