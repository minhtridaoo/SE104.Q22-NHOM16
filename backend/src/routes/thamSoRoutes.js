const express = require('express');
const router = express.Router();
const thamSoController = require('../controllers/thamSoController');

// Khúc 3: Lấy danh sách (GET) và Cập nhật (PUT)
router.get('/', thamSoController.getThamSo);
router.put('/capnhat', thamSoController.updateThamSo); // Dùng PUT để update

module.exports = router;