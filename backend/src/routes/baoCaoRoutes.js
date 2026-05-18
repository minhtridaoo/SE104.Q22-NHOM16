const express = require('express');
const router = express.Router();
const baoCaoController = require('../controllers/baoCaoController');

// 1. Nhóm API Yêu cầu hệ thống TÍNH TOÁN VÀ LƯU báo cáo (POST)
// Dùng kèm Body JSON: { "thang": 5, "nam": 2024 }
router.post('/doanhthu', baoCaoController.taoBaoCaoDoanhThu);
router.post('/congno', baoCaoController.taoBaoCaoCongNo);

// 2. Nhóm API Yêu cầu XEM báo cáo đã lập (GET)
// Dùng Query trên URL: /api/baocao/xem-doanhthu?thang=5&nam=2024
router.get('/xem-doanhthu', baoCaoController.xemBaoCaoDoanhThu);
router.get('/xem-congno', baoCaoController.xemBaoCaoCongNo);

module.exports = router;