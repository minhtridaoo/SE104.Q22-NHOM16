const express = require("express");
const router = express.Router();
const taiKhoanController = require("../controllers/taiKhoanController");
const { kiemTraDangNhap, kiemTraAdmin } = require("../middlewares/authMiddleware");

router.use(kiemTraDangNhap);
router.use(kiemTraAdmin);

router.get("/", taiKhoanController.getDanhSach);
router.post("/them", taiKhoanController.taoTaiKhoan);
router.delete("/xoa/:id", taiKhoanController.xoaTaiKhoan);

module.exports = router;
