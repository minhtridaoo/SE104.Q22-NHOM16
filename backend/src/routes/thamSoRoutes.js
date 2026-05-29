const express = require("express");
const router = express.Router();
const thamSoController = require("../controllers/thamSoController");
const { kiemTraAdmin } = require("../middlewares/authMiddleware");
router.get("/", thamSoController.getThamSo);
router.put("/capnhat", kiemTraAdmin, thamSoController.updateThamSo);
module.exports = router;
