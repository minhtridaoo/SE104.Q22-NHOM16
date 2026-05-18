// File: src/server.js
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

// Trang chủ
app.get('/', (req, res) => res.send('🎉 CHÀO MỪNG ĐẾN VỚI BACKEND SE104 CỦA TRÍ!'));

// Khai báo file chứa các đường dẫn API
const rootRoutes = require('./routes/index');
app.use('/api', rootRoutes);

// Khởi động server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server Backend đang chạy tại: http://localhost:${PORT}`);
});
