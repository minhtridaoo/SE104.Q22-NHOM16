const thamSoModel = require("../models/thamSoModel");
const thamSoController = {
  getThamSo: async (req, res) => {
    try {
      const data = await thamSoModel.getAllThamSo();
      return res.status(200).json(data);
    } catch (error) {
      console.error("Lỗi lấy Tham số:", error);
      return res
        .status(500)
        .json({ error: "Lỗi lấy danh sách tham số quy định!" });
    }
  },
  updateThamSo: async (req, res) => {
    try {
      const { tenThamSo, giaTri } = req.body;
      if (!tenThamSo) {
        return res
          .status(400)
          .json({ error: "Thiếu tên tham số cần cập nhật!" });
      }
      if (giaTri === undefined || giaTri === null) {
        return res.status(400).json({ error: "Thiếu giá trị mới!" });
      }
      if (Number(giaTri) < 0) {
        return res.status(400).json({ error: "Giá trị không được âm!" });
      }
      if (tenThamSo === "TyLeXuat" && Number(giaTri) < 1) {
        return res.status(400).json({ error: "Tỷ lệ xuất phải >= 100%!" });
      }
      const currentValue = await thamSoModel.getGiaTriThamSo(tenThamSo);
      if (currentValue === null) {
        return res
          .status(404)
          .json({ error: `Không tìm thấy tham số '${tenThamSo}'!` });
      }
      await thamSoModel.updateThamSo(tenThamSo, Number(giaTri));
      if (tenThamSo === "TyLeXuat") {
        const db = require("../config/db");
        await db.query(
          `
                    UPDATE MATHANG m
                    JOIN (
                        SELECT ct1.MaMatHang, ct1.DonGiaNhap
                        FROM CT_PHIEUNHAPHANG ct1
                        INNER JOIN (
                            SELECT MaMatHang, MAX(SoPhieuNhap) AS MaxPhieu
                            FROM CT_PHIEUNHAPHANG
                            GROUP BY MaMatHang
                        ) ct2 ON ct1.MaMatHang = ct2.MaMatHang AND ct1.SoPhieuNhap = ct2.MaxPhieu
                    ) t ON m.MaMatHang = t.MaMatHang
                    SET m.DonGiaXuat = ROUND(t.DonGiaNhap * ?)
                `,
          [Number(giaTri)],
        );
      }
      const { ghiLog } = require("../helpers/logger");
      await ghiLog(
        req.user?.username,
        "Thay đổi quy định",
        `Cập nhật tham số '${tenThamSo}': ${currentValue} ➔ ${Number(giaTri)}`,
      );
      return res.status(200).json({
        message: `Cập nhật tham số '${tenThamSo}' thành công!`,
        tenThamSo,
        giaTriCu: currentValue,
        giaTriMoi: Number(giaTri),
      });
    } catch (error) {
      console.error("Lỗi cập nhật Tham số:", error);
      return res
        .status(500)
        .json({ error: "Lỗi Server khi cập nhật tham số!" });
    }
  },
};
module.exports = thamSoController;
