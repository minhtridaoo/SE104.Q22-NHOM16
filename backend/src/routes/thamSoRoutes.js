const express = require("express");
const router = express.Router();
const thamSoController = require("../controllers/thamSoController");
const { kiemTraQuyen } = require("../middlewares/authMiddleware");

const roleUser = kiemTraQuyen(["BOSS", "ADMIN", "USER"]);
const roleAdmin = kiemTraQuyen(["BOSS", "ADMIN"]);

router.get("/", roleUser, thamSoController.getThamSo);
router.put("/capnhat", roleAdmin, thamSoController.updateThamSo);
module.exports = router;
