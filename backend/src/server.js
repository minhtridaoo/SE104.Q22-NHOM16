// File: src/server.js
const express = require('express');
const cors = require('cors');

const app = express();

// Middlewares: Giúp Backend đọc được dữ liệu JSON từ Frontend gửi lên
app.use(cors());
app.use(express.json());

// Khai báo file chứa các đường dẫn API
const rootRoutes = require('./routes/index');
app.use('/api', rootRoutes);

// Khởi động server chạy ở cổng 5000
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server Backend đang chạy ngon lành tại cổng ${PORT}`);
});

app.get('/', (req, res) => res.send('🚀 CHÀO MỪNG ĐẾN VỚI BACKEND SE104 CỦA TRÍ!'));