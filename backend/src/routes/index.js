// Đường dẫn: src/routes/index.js
const express = require('express');
const router = express.Router();

const danhMucRoutes = require('./danhMucRoutes');
const daiLyRoutes = require('./daiLyRoutes');
const thamSoRoutes = require('./thamSoRoutes');
const giaoDichRoutes = require('./giaoDichRoutes');

// Cứ ai gọi có chữ /danhmuc là nhét hết vào danhMucRoutes
router.use('/danhmuc', danhMucRoutes);

// Nhét route đại lý vào
router.use('/daily', daiLyRoutes);

// Nhét route tham số vào
router.use('/thamso', thamSoRoutes);

// Nhét route giao dịch vào
router.use('/giaodich', giaoDichRoutes);

module.exports = router;