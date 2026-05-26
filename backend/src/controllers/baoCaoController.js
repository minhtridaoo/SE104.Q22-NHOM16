// File: src/controllers/baoCaoController.js — Controller xử lý API Báo Cáo
const baoCaoModel = require('../models/baoCaoModel');

const baoCaoController = {
    // ==================== BÁO CÁO DOANH THU ====================

    // POST /api/baocao/doanhthu — Lập báo cáo doanh thu cho tháng/năm
    lapBaoCaoDoanhThu: async (req, res) => {
        try {
            const { thang, nam } = req.body;

            if (!thang || !nam) {
                return res.status(400).json({ error: "Vui lòng chọn tháng và năm!" });
            }
            if (thang < 1 || thang > 12) {
                return res.status(400).json({ error: "Tháng phải từ 1 đến 12!" });
            }

            const result = await baoCaoModel.lapBaoCaoDoanhThu(Number(thang), Number(nam));

            return res.status(200).json({
                message: `Lập báo cáo doanh thu tháng ${thang}/${nam} thành công!`,
                maBCDT: result.maBCDT,
                tongDoanhThu: result.tongDoanhThu,
                soLuongDaiLy: result.soLuongDaiLy
            });
        } catch (error) {
            console.error("Lỗi lập BC Doanh Thu:", error);
            return res.status(500).json({ error: "Lỗi Server khi lập báo cáo doanh thu!" });
        }
    },

    // GET /api/baocao/xem-doanhthu?thang=X&nam=Y — Xem báo cáo doanh thu
    xemBaoCaoDoanhThu: async (req, res) => {
        try {
            const { thang, nam } = req.query;

            if (!thang || !nam) {
                return res.status(400).json({ error: "Vui lòng chọn tháng và năm!" });
            }

            const data = await baoCaoModel.xemBaoCaoDoanhThu(Number(thang), Number(nam));
            return res.status(200).json(data);
        } catch (error) {
            console.error("Lỗi xem BC Doanh Thu:", error);
            return res.status(500).json({ error: "Lỗi Server khi xem báo cáo doanh thu!" });
        }
    },

    // ==================== BÁO CÁO CÔNG NỢ ====================

    // POST /api/baocao/congno — Lập báo cáo công nợ cho tháng/năm
    lapBaoCaoCongNo: async (req, res) => {
        try {
            const { thang, nam } = req.body;

            if (!thang || !nam) {
                return res.status(400).json({ error: "Vui lòng chọn tháng và năm!" });
            }
            if (thang < 1 || thang > 12) {
                return res.status(400).json({ error: "Tháng phải từ 1 đến 12!" });
            }

            const result = await baoCaoModel.lapBaoCaoCongNo(Number(thang), Number(nam));

            return res.status(200).json({
                message: `Lập báo cáo công nợ tháng ${thang}/${nam} thành công!`,
                soLuongDaiLy: result.soLuongDaiLy
            });
        } catch (error) {
            console.error("Lỗi lập BC Công Nợ:", error);
            return res.status(500).json({ error: "Lỗi Server khi lập báo cáo công nợ!" });
        }
    },

    // GET /api/baocao/xem-congno?thang=X&nam=Y — Xem báo cáo công nợ
    xemBaoCaoCongNo: async (req, res) => {
        try {
            const { thang, nam } = req.query;

            if (!thang || !nam) {
                return res.status(400).json({ error: "Vui lòng chọn tháng và năm!" });
            }

            const data = await baoCaoModel.xemBaoCaoCongNo(Number(thang), Number(nam));
            return res.status(200).json(data);
        } catch (error) {
            console.error("Lỗi xem BC Công Nợ:", error);
            return res.status(500).json({ error: "Lỗi Server khi xem báo cáo công nợ!" });
        }
    },

    // GET /api/baocao/xem-tonkho?thang=X&nam=Y
    xemBaoCaoTonKho: async (req, res) => {
        try {
            const { thang, nam } = req.query;
            if (!thang || !nam) {
                return res.status(400).json({ error: "Vui lòng chọn tháng và năm!" });
            }
            const data = await baoCaoModel.xemBaoCaoTonKho(Number(thang), Number(nam));
            return res.status(200).json(data);
        } catch (error) {
            console.error("Lỗi xem BC Tồn Kho:", error);
            return res.status(500).json({ error: "Lỗi Server khi xem báo cáo tồn kho!" });
        }
    },

    // GET /api/baocao/nhatky
    getNhatKy: async (req, res) => {
        try {
            const data = await baoCaoModel.getNhatKy();
            return res.status(200).json(data);
        } catch (error) {
            console.error("Lỗi lấy Nhật ký:", error);
            return res.status(500).json({ error: "Lỗi Server khi lấy nhật ký hoạt động!" });
        }
    }
};

module.exports = baoCaoController;
