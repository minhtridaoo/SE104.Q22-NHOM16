const express = require('express');
const router = express.Router();
const giaoDichController = require('../controllers/giaoDichController');

// 1. LẬP PHIẾU NHẬP
router.post('/phieunhap', giaoDichController.taoPhieuNhap);

// 2. LẬP PHIẾU XUẤT
router.post('/phieuxuat', giaoDichController.taoPhieuXuat);

// 3. LẬP PHIẾU THU TIỀN
router.post('/phieuthu', giaoDichController.taoPhieuThu);

// 4. DANH SÁCH (MỚI THÊM)
router.get('/phieunhap/danhsach', giaoDichController.getDanhSachPhieuNhap);
router.get('/phieuxuat/danhsach', giaoDichController.getDanhSachPhieuXuat);
router.get('/phieuthu/danhsach', giaoDichController.getDanhSachPhieuThu);

// 5. THỐNG KÊ DASHBOARD (MỚI THÊM)
router.get('/thongke', giaoDichController.getThongKe);

module.exports = router;