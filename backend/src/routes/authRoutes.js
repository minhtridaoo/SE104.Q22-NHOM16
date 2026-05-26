const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { kiemTraDangNhap, kiemTraAdmin } = require('../middlewares/authMiddleware');

// Đăng nhập (không cần token)
router.post('/dangnhap', authController.dangNhap);

// Đăng ký — CHỈ ADMIN mới được tạo tài khoản mới (bảo mật)
router.post('/dangky', kiemTraDangNhap, kiemTraAdmin, authController.dangKy);

// Đổi mật khẩu (cần token)
router.put('/doimatkhau', kiemTraDangNhap, authController.doiMatKhau);

module.exports = router;