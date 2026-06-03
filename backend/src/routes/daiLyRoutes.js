const express = require("express");
const router = express.Router();
const daiLyController = require("../controllers/daiLyController");
const { kiemTraQuyen } = require("../middlewares/authMiddleware");

router.use(kiemTraQuyen(["ADMIN", "SALES"]));
router.post("/them", daiLyController.tiepNhanDaiLy);
router.get("/danhsach", daiLyController.traCuuDaiLy);
router.get("/:id", daiLyController.chiTietDaiLy);
router.put("/capnhat/:id", daiLyController.capNhatDaiLy);
router.delete("/xoa/:id", daiLyController.xoaDaiLy);
module.exports = router;
