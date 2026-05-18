const daiLyModel = require('../models/daiLyModel');
const thamSoModel = require('../models/thamSoModel');

const daiLyController = {
    // API: Tiếp nhận đại lý mới
    tiepNhanDaiLy: async (req, res) => {
        try {
            // Rút dữ liệu gửi lên từ Body (Phải khớp với tên biến Model cần)
            const { loaiDaily, tenDaiLy, dienThoai, diaChi, ngayTiepNhan, maQuan, email } = req.body;

            // Bắt lỗi 1: Ràng buộc NOT NULL từ Database
            if (!tenDaiLy || !loaiDaily || !maQuan || !email) {
                return res.status(400).json({ error: "Thiếu thông tin bắt buộc (Tên, Loại, Quận, Email)!" });
            }

            // Bắt lỗi 2: Quy định 1 - Tối đa Đại lý trong Quận (LẤY TỪ DB)
            const soDaiLyHienTai = await daiLyModel.demSoDaiLyTrongQuan(maQuan);
            const soDaiLyToiDa = await thamSoModel.getGiaTriThamSo('SoDailyToiDa') || 4;

            if (soDaiLyHienTai >= soDaiLyToiDa) {
                return res.status(400).json({
                    error: `Vi phạm QĐ1: Quận này đã đạt mức tối đa ${soDaiLyToiDa} đại lý!`
                });
            }

            // Lưu xuống Database
            const result = await daiLyModel.themDaiLy({
                LoaiDaily: loaiDaily,
                TenDaiLy: tenDaiLy,
                DienThoai: dienThoai,
                DiaChi: diaChi,
                NgayTiepNhan: ngayTiepNhan,
                MaQuan: maQuan,
                Email: email
            });

            return res.status(200).json({
                message: "Tuyệt vời! Đã tiếp nhận đại lý thành công!",
                idMoi: result.insertId
            });

        } catch (error) {
            console.error("Lỗi Tiếp Nhận Đại Lý:", error);

            // Xử lý thông minh: Bắt lỗi trùng Email (UNIQUE constraint) từ MySQL
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: "Lỗi: Email này đã được đăng ký cho một đại lý khác!" });
            }

            return res.status(500).json({ error: "Lỗi Server Backend!" });
        }
    },

    // API: Lấy danh sách (Tra cứu)
    traCuuDaiLy: async (req, res) => {
        try {
            const danhSach = await daiLyModel.getDanhSachDaiLy();
            return res.status(200).json({
                message: "Lấy danh sách thành công!",
                soLuong: danhSach.length,
                data: danhSach
            });
        } catch (error) {
            console.error("Lỗi Tra cứu Đại lý:", error);
            return res.status(500).json({ error: "Lỗi móc dữ liệu từ Database!" });
        }
    }
};

module.exports = daiLyController;