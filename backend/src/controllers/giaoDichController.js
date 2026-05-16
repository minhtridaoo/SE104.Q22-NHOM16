const giaoDichModel = require('../models/giaoDichModel');

const giaoDichController = {
    // 1. API: LẬP PHIẾU NHẬP
    taoPhieuNhap: async (req, res) => {
        try {
            const { ngayLap, tongTien, chiTietNhap } = req.body;

            if (!ngayLap || tongTien === undefined || !chiTietNhap || chiTietNhap.length === 0) {
                return res.status(400).json({ error: "Thiếu thông tin phiếu nhập hoặc chi tiết nhập!" });
            }

            const soPhieuNhap = await giaoDichModel.lapPhieuNhap(ngayLap, tongTien, chiTietNhap);
            return res.status(200).json({ message: "Tuyệt vời! Lập phiếu nhập thành công!", soPhieuNhap });

        } catch (error) {
            console.error("Lỗi Lập Phiếu Nhập:", error.message);
            return res.status(500).json({ error: error.message || "Lỗi Server khi lập phiếu nhập!" });
        }
    },

    // 2. API: LẬP PHIẾU XUẤT
    taoPhieuXuat: async (req, res) => {
        try {
            // Đón đúng các biến mà Frontend gửi xuống (Khớp với Model)
            const { maDL, ngayXuat, tongTien, soTienTra, conLai, chiTietXuat } = req.body;

            if (!maDL || !ngayXuat || tongTien === undefined || soTienTra === undefined || conLai === undefined || !chiTietXuat || chiTietXuat.length === 0) {
                return res.status(400).json({ error: "Thiếu thông tin phiếu xuất hoặc chi tiết xuất!" });
            }

            // Kiểm tra thông tin nợ của Đại lý (Quy định 1)
            const thongTinDL = await giaoDichModel.layThongTinDaiLy(maDL);
            if (!thongTinDL) {
                return res.status(404).json({ error: "Không tìm thấy Đại lý này!" });
            }

            if (thongTinDL.TienNo > thongTinDL.NoToiDa) {
                return res.status(400).json({
                    error: `Từ chối xuất hàng! Đại lý đang nợ ${thongTinDL.TienNo} VNĐ, đã vượt mức tối đa (${thongTinDL.NoToiDa} VNĐ).`
                });
            }

            // Thực thi Transaction
            const soPhieuXuat = await giaoDichModel.lapPhieuXuat(maDL, ngayXuat, tongTien, soTienTra, conLai, chiTietXuat);

            return res.status(200).json({
                message: "Tuyệt vời! Lập phiếu xuất hàng thành công!",
                soPhieuXuat
            });

        } catch (error) {
            console.error("Lỗi Lập Phiếu Xuất:", error.message);
            // Bắt lỗi kho không đủ hàng từ Model ném lên
            return res.status(400).json({ error: error.message || "Lỗi Server khi lập phiếu xuất!" });
        }
    },

    // 3. API: LẬP PHIẾU THU TIỀN
    taoPhieuThu: async (req, res) => {
        try {
            const { maDL, ngayThu, soTienThu } = req.body;

            if (!maDL || !ngayThu || soTienThu === undefined) {
                return res.status(400).json({ error: "Thiếu thông tin lập phiếu thu!" });
            }

            if (soTienThu <= 0) {
                return res.status(400).json({ error: "Số tiền thu phải lớn hơn 0!" });
            }

            // Kiểm tra quy định 4: Số tiền thu <= Số tiền đang nợ
            const thongTinDL = await giaoDichModel.layThongTinDaiLy(maDL);
            if (!thongTinDL) return res.status(404).json({ error: "Không tìm thấy Đại lý này!" });

            if (soTienThu > thongTinDL.TienNo) {
                return res.status(400).json({
                    error: `Lỗi! Số tiền thu (${soTienThu}) không được vượt quá số tiền đại lý đang nợ (${thongTinDL.TienNo})!`
                });
            }

            const soPhieuThu = await giaoDichModel.lapPhieuThu(maDL, ngayThu, soTienThu);

            return res.status(200).json({
                message: "Tuyệt vời! Lập phiếu thu tiền thành công, đã trừ nợ cho đại lý!",
                soPhieuThu
            });

        } catch (error) {
            console.error("Lỗi Lập Phiếu Thu:", error.message);
            return res.status(400).json({ error: error.message || "Lỗi Server khi lập phiếu thu!" });
        }
    }
};

module.exports = giaoDichController;