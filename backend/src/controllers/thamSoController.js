// File: src/controllers/thamSoController.js — Controller xử lý API Tham Số (Quy Định)
const thamSoModel = require('../models/thamSoModel');

const thamSoController = {
    // GET /api/thamso — Lấy tất cả tham số quy định
    getThamSo: async (req, res) => {
        try {
            const data = await thamSoModel.getAllThamSo();
            return res.status(200).json(data);
        } catch (error) {
            console.error("Lỗi lấy Tham số:", error);
            return res.status(500).json({ error: "Lỗi lấy danh sách tham số quy định!" });
        }
    },

    // PUT /api/thamso/capnhat — Cập nhật một tham số
    updateThamSo: async (req, res) => {
        try {
            const { tenThamSo, giaTri } = req.body;

            if (!tenThamSo) {
                return res.status(400).json({ error: "Thiếu tên tham số cần cập nhật!" });
            }
            if (giaTri === undefined || giaTri === null) {
                return res.status(400).json({ error: "Thiếu giá trị mới!" });
            }
            if (Number(giaTri) < 0) {
                return res.status(400).json({ error: "Giá trị không được âm!" });
            }

            // Kiểm tra tham số có tồn tại không
            const currentValue = await thamSoModel.getGiaTriThamSo(tenThamSo);
            if (currentValue === null) {
                return res.status(404).json({ error: `Không tìm thấy tham số '${tenThamSo}'!` });
            }

            await thamSoModel.updateThamSo(tenThamSo, Number(giaTri));
            
            // Tự động cập nhật Đơn giá xuất của toàn bộ mặt hàng khi đổi tỷ lệ
            if (tenThamSo === 'TyLeDonGiaXuat' || tenThamSo === 'TyLeXuat') {
                const db = require('../config/db');
                const sql = `
                    UPDATE MATHANG m
                    JOIN (
                        SELECT ct.MaMatHang, ct.DonGiaNhap
                        FROM CT_PHIEUNHAPHANG ct
                        INNER JOIN (
                            SELECT MaMatHang, MAX(SoPhieuNhap) AS MaxPhieu
                            FROM CT_PHIEUNHAPHANG
                            GROUP BY MaMatHang
                        ) latest ON ct.MaMatHang = latest.MaMatHang AND ct.SoPhieuNhap = latest.MaxPhieu
                    ) AS LatestNhap ON m.MaMatHang = LatestNhap.MaMatHang
                    SET m.DonGiaXuat = ROUND(LatestNhap.DonGiaNhap * (? / 100));
                `;
                await db.query(sql, [Number(giaTri)]);
            }
            
            const { ghiLog } = require('../helpers/logger');
            await ghiLog(req.user?.username, 'Thay đổi quy định', `Cập nhật tham số '${tenThamSo}': ${currentValue} ➔ ${Number(giaTri)}`);

            return res.status(200).json({
                message: `Cập nhật tham số '${tenThamSo}' thành công!`,
                tenThamSo,
                giaTriCu: currentValue,
                giaTriMoi: Number(giaTri)
            });
        } catch (error) {
            console.error("Lỗi cập nhật Tham số:", error);
            return res.status(500).json({ error: "Lỗi Server khi cập nhật tham số!" });
        }
    }
};

module.exports = thamSoController;
