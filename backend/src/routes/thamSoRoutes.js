const express = require("express");
const router = express.Router();
const thamSoController = require("../controllers/thamSoController");
const { kiemTraQuyen } = require("../middlewares/authMiddleware");

router.use(kiemTraQuyen(["BOSS", "ADMIN"]));
router.get("/", thamSoController.getThamSo);
router.put("/capnhat", thamSoController.updateThamSo);
module.exports = router;
