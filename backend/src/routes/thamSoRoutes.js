const express = require('express');
const router = express.Router();
const thamSoController = require('../controllers/thamSoController');
const { kiemTraAdmin } = require('../middlewares/authMiddleware');

// GET: Lấy danh sách tham số (đã kiểm tra đăng nhập ở index.js)
router.get('/', thamSoController.getThamSo);

// PUT: Cập nhật quy định — chỉ ADMIN (đã kiểm tra đăng nhập ở index.js)
router.put('/capnhat', kiemTraAdmin, thamSoController.updateThamSo);

module.exports = router;