const express = require("express");
const router = express.Router();
const baoCaoController = require("../controllers/baoCaoController");
const { kiemTraQuyen } = require("../middlewares/authMiddleware");

router.use(kiemTraQuyen(["BOSS", "ADMIN", "USER"]));
router.post("/doanhthu", baoCaoController.lapBaoCaoDoanhThu);
router.get("/xem-doanhthu", baoCaoController.xemBaoCaoDoanhThu);
router.post("/congno", baoCaoController.lapBaoCaoCongNo);
router.get("/xem-congno", baoCaoController.xemBaoCaoCongNo);
router.get("/xem-tonkho", baoCaoController.xemBaoCaoTonKho);
router.get("/nhatky", kiemTraQuyen(["BOSS"]), baoCaoController.getNhatKy);
module.exports = router;
