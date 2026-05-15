const thamSoModel = require('../models/thamSoModel');

const thamSoController = {
    // API: Lấy danh sách quy định
    getThamSo: async (req, res) => {
        try {
            const danhSach = await thamSoModel.layDanhSachThamSo();
            return res.status(200).json(danhSach);
        } catch (error) {
            console.error("Lỗi lấy Tham Số:", error);
            return res.status(500).json({ error: "Lỗi Server khi lấy Tham Số!" });
        }
    },

    // API: Cập nhật quy định
    updateThamSo: async (req, res) => {
        try {
            const { tenThamSo, giaTri } = req.body;

            // Bắt lỗi nếu gửi thiếu data
            if (!tenThamSo || giaTri === undefined) {
                return res.status(400).json({ error: "Thiếu Tên tham số hoặc Giá trị cần cập nhật!" });
            }

            await thamSoModel.capNhatThamSo(tenThamSo, giaTri);

            return res.status(200).json({
                message: `Tuyệt vời! Đã cập nhật ${tenThamSo} thành ${giaTri} thành công!`
            });
        } catch (error) {
            console.error("Lỗi cập nhật Tham Số:", error);
            return res.status(500).json({ error: "Lỗi Server khi cập nhật Tham Số!" });
        }
    }
};

module.exports = thamSoController;