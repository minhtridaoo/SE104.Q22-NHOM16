const baoCaoModel = require('../models/baoCaoModel');

const baoCaoController = {
    // ---- API TẠO BÁO CÁO (POST) ----
    taoBaoCaoDoanhThu: async (req, res) => {
        try {
            const { thang, nam } = req.body;
            if (!thang || !nam) return res.status(400).json({ error: "Vui lòng cung cấp Tháng và Năm!" });

            const result = await baoCaoModel.lapBaoCaoDoanhThu(thang, nam);
            return res.status(200).json({
                message: `Lập Báo Cáo Doanh Thu tháng ${thang}/${nam} thành công!`,
                tongDoanhThu: result.tongDoanhThu
            });
        } catch (error) {
            return res.status(400).json({ error: error.message || "Lỗi Server!" });
        }
    },

    taoBaoCaoCongNo: async (req, res) => {
        try {
            const { thang, nam } = req.body;
            if (!thang || !nam) return res.status(400).json({ error: "Vui lòng cung cấp Tháng và Năm!" });

            await baoCaoModel.lapBaoCaoCongNo(thang, nam);
            return res.status(200).json({ message: `Lập Báo Cáo Công Nợ tháng ${thang}/${nam} thành công!` });
        } catch (error) {
            return res.status(500).json({ error: "Lỗi Server!" });
        }
    },

    // ---- API XEM BÁO CÁO (GET) ----
    xemBaoCaoDoanhThu: async (req, res) => {
        try {
            // Lấy từ query string trên URL (Ví dụ: ?thang=5&nam=2024)
            const { thang, nam } = req.query;
            if (!thang || !nam) return res.status(400).json({ error: "Thiếu tháng hoặc năm!" });

            const data = await baoCaoModel.getBaoCaoDoanhThu(thang, nam);
            return res.status(200).json(data);
        } catch (error) {
            return res.status(500).json({ error: "Lỗi móc dữ liệu báo cáo!" });
        }
    },

    xemBaoCaoCongNo: async (req, res) => {
        try {
            const { thang, nam } = req.query;
            if (!thang || !nam) return res.status(400).json({ error: "Thiếu tháng hoặc năm!" });

            const data = await baoCaoModel.getBaoCaoCongNo(thang, nam);
            return res.status(200).json(data);
        } catch (error) {
            return res.status(500).json({ error: "Lỗi móc dữ liệu báo cáo!" });
        }
    }
};

module.exports = baoCaoController;