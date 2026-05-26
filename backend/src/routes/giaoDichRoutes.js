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

// 6. XÓA PHIẾU NHẬP (hoàn trả tồn kho)
router.delete('/phieunhap/:id', giaoDichController.xoaPhieuNhap);

// 7. XÓA PHIẾU XUẤT (hoàn trả kho + nợ)
router.delete('/phieuxuat/:id', giaoDichController.xoaPhieuXuat);

// 8. XÓA PHIẾU THU (hoàn trả nợ)
router.delete('/phieuthu/:id', giaoDichController.xoaPhieuThu);

// 9. CẬP NHẬT PHIẾU XUẤT
router.put('/phieuxuat/:id', giaoDichController.capNhatPhieuXuat);

// 10. CẬP NHẬT PHIẾU THU
router.put('/phieuthu/:id', giaoDichController.capNhatPhieuThu);

// 11. CẬP NHẬT PHIẾU NHẬP
router.put('/phieunhap/:id', giaoDichController.capNhatPhieuNhap);

module.exports = router;