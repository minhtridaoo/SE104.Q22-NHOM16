const express = require("express");
const router = express.Router();
const giaoDichController = require("../controllers/giaoDichController");
const { kiemTraQuyen } = require("../middlewares/authMiddleware");

const roleUser = kiemTraQuyen(["ADMIN", "USER"]);

router.post("/phieunhap", roleUser, giaoDichController.taoPhieuNhap);
router.post("/phieuxuat", roleUser, giaoDichController.taoPhieuXuat);
router.post("/phieuthu", roleUser, giaoDichController.taoPhieuThu);
router.get("/phieunhap/danhsach", roleUser, giaoDichController.getDanhSachPhieuNhap);
router.get("/phieuxuat/danhsach", roleUser, giaoDichController.getDanhSachPhieuXuat);
router.get("/phieuthu/danhsach", roleUser, giaoDichController.getDanhSachPhieuThu);
router.get("/thongke", roleUser, giaoDichController.getThongKe);
router.delete("/phieunhap/:id", roleUser, giaoDichController.xoaPhieuNhap);
router.delete("/phieuxuat/:id", roleUser, giaoDichController.xoaPhieuXuat);
router.delete("/phieuthu/:id", roleUser, giaoDichController.xoaPhieuThu);
router.put("/phieuxuat/:id", roleUser, giaoDichController.capNhatPhieuXuat);
router.put("/phieuthu/:id", roleUser, giaoDichController.capNhatPhieuThu);
router.put("/phieunhap/:id", roleUser, giaoDichController.capNhatPhieuNhap);

module.exports = router;
