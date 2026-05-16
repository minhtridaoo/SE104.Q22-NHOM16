const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Khúc 3: Đăng ký và Đăng nhập (Đều dùng POST vì có gửi JSON tài khoản/mật khẩu lên)
router.post('/dangky', authController.dangKy);
router.post('/dangnhap', authController.dangNhap);

module.exports = router;