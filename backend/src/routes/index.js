// Đường dẫn: src/routes/index.js
const express = require('express');
const router = express.Router();

const danhMucRoutes = require('./danhMucRoutes');

// Cứ ai gọi có chữ /danhmuc là nhét hết vào danhMucRoutes
router.use('/danhmuc', danhMucRoutes);

const daiLyRoutes = require('./daiLyRoutes');
// Nhét route đại lý vào
router.use('/daily', daiLyRoutes);

module.exports = router;