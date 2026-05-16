const express = require('express');
const router = express.Router();
const giaoDichController = require('../controllers/giaoDichController');

// 1. LẬP PHIẾU NHẬP
router.post('/phieunhap', giaoDichController.taoPhieuNhap);

// 2. LẬP PHIẾU XUẤT
router.post('/phieuxuat', giaoDichController.taoPhieuXuat);

// 3. LẬP PHIẾU THU TIỀN
router.post('/phieuthu', giaoDichController.taoPhieuThu);

module.exports = router;