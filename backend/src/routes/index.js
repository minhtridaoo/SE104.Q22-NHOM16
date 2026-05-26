// Đường dẫn: src/routes/index.js
const express = require('express');
const router = express.Router();

const danhMucRoutes = require('./danhMucRoutes');
const daiLyRoutes = require('./daiLyRoutes');
const thamSoRoutes = require('./thamSoRoutes');
const giaoDichRoutes = require('./giaoDichRoutes');
const baoCaoRoutes = require('./baoCaoRoutes');
const authRoutes = require('./authRoutes');

// Middleware bảo vệ
const { kiemTraDangNhap } = require('../middlewares/authMiddleware');

// Auth routes (KHÔNG cần đăng nhập)
router.use('/auth', authRoutes);

// Các routes bên dưới ĐỀU cần đăng nhập (JWT)
router.use('/danhmuc', kiemTraDangNhap, danhMucRoutes);
router.use('/daily', kiemTraDangNhap, daiLyRoutes);
router.use('/giaodich', kiemTraDangNhap, giaoDichRoutes);
router.use('/baocao', kiemTraDangNhap, baoCaoRoutes);

// Tham số: GET + PUT đều cần đăng nhập, PUT cần thêm ADMIN (kiểm tra trong thamSoRoutes)
router.use('/thamso', kiemTraDangNhap, thamSoRoutes);

module.exports = router;