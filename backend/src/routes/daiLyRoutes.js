const express = require('express');
const router = express.Router();
const daiLyController = require('../controllers/daiLyController');

// POST /api/daily/them — Tiếp nhận đại lý mới
router.post('/them', daiLyController.tiepNhanDaiLy);

// GET /api/daily/danhsach — Tra cứu danh sách đại lý
router.get('/danhsach', daiLyController.traCuuDaiLy);

// GET /api/daily/:id — Lấy chi tiết 1 đại lý
router.get('/:id', daiLyController.chiTietDaiLy);

// PUT /api/daily/capnhat/:id — Cập nhật thông tin đại lý
router.put('/capnhat/:id', daiLyController.capNhatDaiLy);

// DELETE /api/daily/xoa/:id — Xóa đại lý
router.delete('/xoa/:id', daiLyController.xoaDaiLy);

module.exports = router;