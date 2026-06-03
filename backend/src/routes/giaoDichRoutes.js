const express = require("express");
const router = express.Router();
const giaoDichController = require("../controllers/giaoDichController");
const { kiemTraQuyen } = require("../middlewares/authMiddleware");

const roleUser = kiemTraQuyen(["BOSS", "ADMIN", "USER"]);
const roleAdmin = kiemTraQuyen(["BOSS", "ADMIN"]);

router.post("/phieunhap", roleUser, giaoDichController.taoPhieuNhap);
router.post("/phieuxuat", roleUser, giaoDichController.taoPhieuXuat);
router.post("/phieuthu", roleUser, giaoDichController.taoPhieuThu);
router.get("/phieunhap/danhsach", roleUser, giaoDichController.getDanhSachPhieuNhap);
router.get("/phieuxuat/danhsach", roleUser, giaoDichController.getDanhSachPhieuXuat);
router.get("/phieuthu/danhsach", roleUser, giaoDichController.getDanhSachPhieuThu);
router.get("/thongke", roleUser, giaoDichController.getThongKe);
router.delete("/phieunhap/:id", roleAdmin, giaoDichController.xoaPhieuNhap);
router.delete("/phieuxuat/:id", roleAdmin, giaoDichController.xoaPhieuXuat);
router.delete("/phieuthu/:id", roleAdmin, giaoDichController.xoaPhieuThu);
router.put("/phieuxuat/:id", roleAdmin, giaoDichController.capNhatPhieuXuat);
router.put("/phieuthu/:id", roleAdmin, giaoDichController.capNhatPhieuThu);
router.put("/phieunhap/:id", roleAdmin, giaoDichController.capNhatPhieuNhap);

module.exports = router;
