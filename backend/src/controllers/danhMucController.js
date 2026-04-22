// Đường dẫn: src/controllers/danhMucController.js
const danhMucModel = require('../models/danhMucModel');

const danhMucController = {
    themQuanMoi: async (req, res) => {
        try {
            // Lấy tên quận người dùng nhập
            const { tenQuan } = req.body;

            // Chặn 1: Không nhập gì mà đòi thêm à?
            if (!tenQuan) {
                return res.status(400).json({ error: "Ê! Tên quận không được để trống nha!" });
            }

            // Chặn 2: Báo cáo nói tối đa 20 quận!
            const soLuongHienTai = await danhMucModel.demSoLuongQuan();
            if (soLuongHienTai >= 20) {
                return res.status(400).json({ error: "Lỗi QĐ2: Chỉ được tối đa 20 quận thôi!" });
            }

            // Ngon lành hết thì lưu thôi
            const quanDaLuu = await danhMucModel.themQuan(tenQuan);
            return res.status(200).json({
                message: "Tuyệt vời! Thêm quận thành công rồi sếp!",
                data: quanDaLuu
            });

        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: "Server bị cháy rồi!" });
        }
    }
};

module.exports = danhMucController;