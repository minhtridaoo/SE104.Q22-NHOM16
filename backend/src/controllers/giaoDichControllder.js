const giaoDichModel = require('../models/giaoDichModel');

const giaoDichController = {
    taoPhieuXuat: async (req, res) => {
        try {
            const { maDaiLy, ngayLapPhieu, danhSachHang } = req.body;

            // Bắt lỗi cơ bản
            if (!maDaiLy || !danhSachHang || danhSachHang.length === 0) {
                return res.status(400).json({ error: "Thiếu thông tin đại lý hoặc danh sách mặt hàng!" });
            }

            // Kiểm tra Quy định Tiền Nợ
            const thongTinDL = await giaoDichModel.layThongTinDaiLy(maDaiLy);
            if (!thongTinDL) {
                return res.status(404).json({ error: "Không tìm thấy Đại lý này!" });
            }

            // Nếu nợ hiện tại đã vượt qua Nợ Tối Đa thì không cho xuất hàng nữa
            if (thongTinDL.TienNo > thongTinDL.NoToiDa) {
                return res.status(400).json({
                    error: `Đại lý này đang nợ ${thongTinDL.TienNo} VNĐ, vượt quá mức nợ tối đa (${thongTinDL.NoToiDa} VNĐ). Không thể xuất hàng!`
                });
            }

            // Chạy Transaction lập phiếu
            const soPhieuMoi = await giaoDichModel.lapPhieuXuat(maDaiLy, ngayLapPhieu, danhSachHang);

            return res.status(200).json({
                message: "Tuyệt vời! Lập phiếu xuất hàng thành công!",
                soPhieuXuat: soPhieuMoi
            });

        } catch (error) {
            console.error("Lỗi Lập Phiếu Xuất:", error.message);
            // Bắt lỗi do kho không đủ hàng từ Model quăng ra
            return res.status(400).json({ error: error.message || "Lỗi Server khi lập phiếu xuất!" });
        }
    }
};

module.exports = giaoDichController;