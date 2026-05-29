const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const {
  kiemTraDangNhap,
  kiemTraAdmin,
} = require("../middlewares/authMiddleware");
router.post("/dangnhap", authController.dangNhap);
router.post("/dangky", kiemTraDangNhap, kiemTraAdmin, authController.dangKy);
router.put("/doimatkhau", kiemTraDangNhap, authController.doiMatKhau);
module.exports = router;
