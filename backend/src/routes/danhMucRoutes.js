// File: src/routes/danhMucRoutes.js — Routes cho Danh Mục
const express = require('express');
const router = express.Router();
const danhMucController = require('../controllers/danhMucController');

// ==================== QUẬN ====================
router.get('/quan', danhMucController.getQuan);
router.post('/quan/them', danhMucController.themQuan);
router.put('/quan/capnhat/:id', danhMucController.capNhatQuan);
router.delete('/quan/xoa/:id', danhMucController.xoaQuan);

// ==================== LOẠI ĐẠI LÝ ====================
router.get('/loaidaily', danhMucController.getLoaiDaiLy);
router.post('/loaidaily/them', danhMucController.themLoaiDaiLy);
router.put('/loaidaily/capnhat/:id', danhMucController.capNhatLoaiDaiLy);
router.delete('/loaidaily/xoa/:id', danhMucController.xoaLoaiDaiLy);

// ==================== ĐƠN VỊ TÍNH ====================
router.get('/dvt', danhMucController.getDVT);
router.post('/dvt/them', danhMucController.themDVT);
router.put('/dvt/capnhat/:id', danhMucController.capNhatDVT);
router.delete('/dvt/xoa/:id', danhMucController.xoaDVT);

// ==================== MẶT HÀNG ====================
router.get('/mathang', danhMucController.getMatHang);
router.post('/mathang/them', danhMucController.themMatHang);
router.put('/mathang/capnhat/:id', danhMucController.capNhatMatHang);
router.delete('/mathang/xoa/:id', danhMucController.xoaMatHang);

module.exports = router;
