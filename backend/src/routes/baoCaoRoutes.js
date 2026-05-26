// File: src/routes/baoCaoRoutes.js — Routes cho Báo Cáo
const express = require('express');
const router = express.Router();
const baoCaoController = require('../controllers/baoCaoController');

// ==================== BÁO CÁO DOANH THU ====================
// POST /api/baocao/doanhthu → Lập báo cáo doanh thu
router.post('/doanhthu', baoCaoController.lapBaoCaoDoanhThu);

// GET /api/baocao/xem-doanhthu?thang=X&nam=Y → Xem báo cáo doanh thu
router.get('/xem-doanhthu', baoCaoController.xemBaoCaoDoanhThu);

// ==================== BÁO CÁO CÔNG NỢ ====================
// POST /api/baocao/congno → Lập báo cáo công nợ
router.post('/congno', baoCaoController.lapBaoCaoCongNo);

// GET /api/baocao/xem-congno?thang=X&nam=Y → Xem báo cáo công nợ
router.get('/xem-congno', baoCaoController.xemBaoCaoCongNo);

// ==================== BÁO CÁO TỒN KHO & NHẬT KÝ ====================
// GET /api/baocao/xem-tonkho?thang=X&nam=Y → Xem báo cáo tồn kho
router.get('/xem-tonkho', baoCaoController.xemBaoCaoTonKho);

// GET /api/baocao/nhatky → Lấy nhật ký hoạt động
router.get('/nhatky', baoCaoController.getNhatKy);

module.exports = router;
