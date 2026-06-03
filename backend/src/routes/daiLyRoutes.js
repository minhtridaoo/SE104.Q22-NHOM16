const express = require("express");
const router = express.Router();
const daiLyController = require("../controllers/daiLyController");
const { kiemTraQuyen } = require("../middlewares/authMiddleware");

const roleUser = kiemTraQuyen(["BOSS", "ADMIN", "USER"]);
const roleAdmin = kiemTraQuyen(["BOSS", "ADMIN"]);

router.post("/them", roleUser, daiLyController.tiepNhanDaiLy);
router.get("/danhsach", roleUser, daiLyController.traCuuDaiLy);
router.get("/:id", roleUser, daiLyController.chiTietDaiLy);
router.put("/capnhat/:id", roleAdmin, daiLyController.capNhatDaiLy);
router.delete("/xoa/:id", roleAdmin, daiLyController.xoaDaiLy);
module.exports = router;
