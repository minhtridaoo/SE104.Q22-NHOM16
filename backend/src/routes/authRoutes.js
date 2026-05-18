const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { kiemTraDangNhap } = require('../middlewares/authMiddleware');

// Đăng ký và Đăng nhập (không cần token)
router.post('/dangky', authController.dangKy);
router.post('/dangnhap', authController.dangNhap);

// Đổi mật khẩu (cần token)
router.put('/doimatkhau', kiemTraDangNhap, authController.doiMatKhau);

module.exports = router;