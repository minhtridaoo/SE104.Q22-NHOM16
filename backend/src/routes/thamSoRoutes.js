const express = require('express');
const router = express.Router();
const thamSoController = require('../controllers/thamSoController');

// ĐÃ THÊM: Gọi anh bảo vệ ra
const authMiddleware = require('../middlewares/authMiddleware');

// Khúc 3: Lấy danh sách (GET) và Cập nhật (PUT)
router.get('/', thamSoController.getThamSo);
// NHƯNG! Cập nhật quy định thì phải qua 2 lớp bảo vệ: Đăng nhập chưa? + Có phải ADMIN không?
router.put('/capnhat', 
    authMiddleware.kiemTraDangNhap, // Bảo vệ 1 canh cửa
    authMiddleware.kiemTraAdmin,    // Bảo vệ 2 canh cửa
    thamSoController.updateThamSo   // Lọt qua 2 ông trên mới được vào đây!
);
module.exports = router;