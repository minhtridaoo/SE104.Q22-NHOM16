// File: src/server.js — Entry point Backend SE104
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middlewares
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://127.0.0.1:5173',
    ],
    credentials: true
}));
app.use(express.json());

// Request logging middleware — ghi log mỗi request đến
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        const statusColor = res.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m';
        console.log(
            `${statusColor}${req.method}\x1b[0m ${req.originalUrl} → ${res.statusCode} (${duration}ms)`
        );
    });
    next();
});

// Trang chủ
app.get('/', (req, res) => res.json({
    message: '🎉 CHÀO MỪNG ĐẾN VỚI BACKEND SE104 CỦA TRÍ!',
    version: '2.0.0',
    status: 'running'
}));

// Khai báo file chứa các đường dẫn API
const rootRoutes = require('./routes/index');
app.use('/api', rootRoutes);

// Global Error Handler — bắt mọi lỗi không xử lý được
app.use((err, req, res, next) => {
    console.error('❌ Unhandled Error:', err.stack || err.message);
    res.status(500).json({
        error: 'Lỗi hệ thống không xác định! Vui lòng thử lại.',
        ...(process.env.NODE_ENV === 'development' && { detail: err.message })
    });
});

// 404 handler cho route không tồn tại
app.use((req, res) => {
    res.status(404).json({
        error: `Không tìm thấy API: ${req.method} ${req.originalUrl}`
    });
});

// Khởi động server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server Backend đang chạy tại: http://localhost:${PORT}`);
    console.log(`📋 API Base: http://localhost:${PORT}/api`);
});
