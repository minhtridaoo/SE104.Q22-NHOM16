// Đường dẫn: src/routes/index.js
const express = require('express');
const router = express.Router();

const danhMucRoutes = require('./danhMucRoutes');
const daiLyRoutes = require('./daiLyRoutes');
const thamSoRoutes = require('./thamSoRoutes');
const giaoDichRoutes = require('./giaoDichRoutes');
const baoCaoRoutes = require('./baoCaoRoutes');
const authRoutes = require('./authRoutes');

// Cứ ai gọi có chữ /danhmuc là nhét hết vào danhMucRoutes
router.use('/danhmuc', danhMucRoutes);

// Nhét route đại lý vào
router.use('/daily', daiLyRoutes);

// Nhét route tham số vào
router.use('/thamso', thamSoRoutes);

// Nhét route giao dịch vào
router.use('/giaodich', giaoDichRoutes);

// Nhét route báo cáo vào
router.use('/baocao', baoCaoRoutes);

// Nhét route auth vào
router.use('/auth', authRoutes);

module.exports = router;