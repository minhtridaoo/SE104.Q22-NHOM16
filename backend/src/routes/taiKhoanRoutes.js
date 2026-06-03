const express = require("express");
const router = express.Router();
const taiKhoanController = require("../controllers/taiKhoanController");
const { kiemTraDangNhap, kiemTraQuyen } = require("../middlewares/authMiddleware");

router.use(kiemTraDangNhap);
router.use(kiemTraQuyen(["BOSS", "ADMIN"]));

router.get("/", taiKhoanController.getDanhSach);
router.post("/them", taiKhoanController.taoTaiKhoan);
router.delete("/xoa/:id", taiKhoanController.xoaTaiKhoan);

module.exports = router;
