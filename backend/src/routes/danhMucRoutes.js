// Đường dẫn: src/routes/danhMucRoutes.js
const express = require('express');
const router = express.Router();
const danhMucController = require('../controllers/danhMucController');

// Tạo link: /quan/them
router.post('/quan/them', danhMucController.themQuanMoi);

module.exports = router;