// File: src/routes/danhMucRoutes.js
const express = require('express');
const router = express.Router();
const danhMucController = require('../controllers/danhMucController');

// API cho Quận
router.get('/quan', danhMucController.getQuan);         // Lấy DS Quận
router.post('/quan/them', danhMucController.postQuan);  // Thêm Quận mới

// API cho Loại Đại Lý
router.get('/loaidaily', danhMucController.getLoaiDaiLy);        // Lấy DS Loại Đại Lý
router.post('/loaidaily/them', danhMucController.postLoaiDaiLy); // Thêm Loại mới

// API cho Đơn Vị Tính
router.get('/dvt', danhMucController.getDVT);
router.post('/dvt/them', danhMucController.postDVT);

// API cho Mặt Hàng
router.get('/mathang', danhMucController.getMatHang);
router.post('/mathang/them', danhMucController.postMatHang);

module.exports = router;    