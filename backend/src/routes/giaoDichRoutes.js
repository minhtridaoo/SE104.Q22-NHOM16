const express = require('express');
const router = express.Router();
const giaoDichController = require('../controllers/giaoDichController');

// Khúc 3: POST /api/giaodich/phieuxuat
router.post('/phieuxuat', giaoDichController.taoPhieuXuat);

module.exports = router;