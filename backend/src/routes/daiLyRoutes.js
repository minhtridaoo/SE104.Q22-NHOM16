// File: src/routes/daiLyRoutes.js
const express = require('express');
const router = express.Router();
const daiLyController = require('../controllers/daiLyController');

// Mở link: POST /api/daily/them
router.post('/them', daiLyController.tiepNhanDaiLy);

// Nhớ đổi thành GET nhé vì mình ĐI LẤY dữ liệu, không phải GỬI (POST) nữa
router.get('/danhsach', daiLyController.traCuuDaiLy);


module.exports = router;