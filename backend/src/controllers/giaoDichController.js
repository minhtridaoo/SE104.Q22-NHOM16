const giaoDichModel = require('../models/giaoDichModel');
const thamSoModel = require('../models/thamSoModel');
const { ghiLog } = require('../helpers/logger');

const giaoDichController = {
    // 1. API: LẬP PHIẾU NHẬP
    taoPhieuNhap: async (req, res) => {
        try {
            const { ngayLap, tongTien, chiTietNhap } = req.body;

            if (!ngayLap || tongTien === undefined || !chiTietNhap || chiTietNhap.length === 0) {
                return res.status(400).json({ error: "Thiếu thông tin phiếu nhập hoặc chi tiết nhập!" });
            }

            const soPhieuNhap = await giaoDichModel.lapPhieuNhap(ngayLap, tongTien, chiTietNhap);
            await ghiLog(req.user?.username, 'Lập phiếu nhập', `Lập phiếu nhập hàng thành công (Số phiếu: ${soPhieuNhap}, Tổng tiền: ${new Intl.NumberFormat('vi-VN').format(tongTien)} ₫)`);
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
            const { maDL, ngayXuat, tongTien, soTienTra, chiTietXuat } = req.body;

            if (!maDL || !ngayXuat || tongTien === undefined || soTienTra === undefined || !chiTietXuat || chiTietXuat.length === 0) {
                return res.status(400).json({ error: "Thiếu thông tin phiếu xuất hoặc chi tiết xuất!" });
            }

            // ✅ Chặn: Số tiền trả KHÔNG được vượt quá tổng tiền hàng
            if (Number(soTienTra) > Number(tongTien)) {
                return res.status(400).json({
                    error: `Số tiền trả (${new Intl.NumberFormat('vi-VN').format(soTienTra)} ₫) không được vượt quá tổng tiền hàng (${new Intl.NumberFormat('vi-VN').format(tongTien)} ₫)!`
                });
            }

            // ✅ Tính lại conLai ở server (không tin frontend)
            const conLai = Number(tongTien) - Number(soTienTra);

            // Kiểm tra thông tin nợ của Đại lý (Quy định 5: nợ ≤ NoToiDa)
            const thongTinDL = await giaoDichModel.layThongTinDaiLy(maDL);
            if (!thongTinDL) {
                return res.status(404).json({ error: "Không tìm thấy Đại lý này!" });
            }

            if (thongTinDL.TienNo + conLai > thongTinDL.NoToiDa) {
                return res.status(400).json({
                    error: `Từ chối xuất hàng! Nợ hiện tại (${new Intl.NumberFormat('vi-VN').format(thongTinDL.TienNo)} ₫) cộng thêm nợ mới (${new Intl.NumberFormat('vi-VN').format(conLai)} ₫) sẽ vượt mức tối đa (${new Intl.NumberFormat('vi-VN').format(thongTinDL.NoToiDa)} ₫).`
                });
            }

            // Thực thi Transaction
            const soPhieuXuat = await giaoDichModel.lapPhieuXuat(maDL, ngayXuat, tongTien, Number(soTienTra), conLai, chiTietXuat);

            await ghiLog(req.user?.username, 'Lập phiếu xuất', `Lập phiếu xuất hàng (Số phiếu: ${soPhieuXuat}, Đại lý ID: ${maDL}, Tổng tiền: ${new Intl.NumberFormat('vi-VN').format(tongTien)} ₫, Số tiền trả: ${new Intl.NumberFormat('vi-VN').format(soTienTra)} ₫)`);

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

            // Lấy thông tin đại lý
            const thongTinDL = await giaoDichModel.layThongTinDaiLy(maDL);
            if (!thongTinDL) return res.status(404).json({ error: "Không tìm thấy Đại lý này!" });

            // ✅ LUÔN chặn: Số tiền thu KHÔNG được vượt quá tiền nợ (tránh nợ âm)
            if (soTienThu > thongTinDL.TienNo) {
                return res.status(400).json({
                    error: `Số tiền thu (${new Intl.NumberFormat('vi-VN').format(soTienThu)} ₫) không được vượt quá số tiền đại lý đang nợ (${new Intl.NumberFormat('vi-VN').format(thongTinDL.TienNo)} ₫)!`
                });
            }

            const soPhieuThu = await giaoDichModel.lapPhieuThu(maDL, ngayThu, soTienThu);

            await ghiLog(req.user?.username, 'Lập phiếu thu', `Lập phiếu thu tiền (Số phiếu: ${soPhieuThu}, Đại lý ID: ${maDL}, Số tiền thu: ${new Intl.NumberFormat('vi-VN').format(soTienThu)} ₫)`);

            return res.status(200).json({
                message: "Tuyệt vời! Lập phiếu thu tiền thành công, đã trừ nợ cho đại lý!",
                soPhieuThu
            });

        } catch (error) {
            console.error("Lỗi Lập Phiếu Thu:", error.message);
            return res.status(400).json({ error: error.message || "Lỗi Server khi lập phiếu thu!" });
        }
    },

    // 4. API: LẤY DANH SÁCH PHIẾU NHẬP (MỚI THÊM)
    getDanhSachPhieuNhap: async (req, res) => {
        try {
            const data = await giaoDichModel.getDanhSachPhieuNhap();
            return res.status(200).json({ data });
        } catch (error) {
            console.error("Lỗi lấy DS phiếu nhập:", error);
            return res.status(500).json({ error: "Lỗi lấy danh sách phiếu nhập!" });
        }
    },

    // 5. API: LẤY DANH SÁCH PHIẾU XUẤT (MỚI THÊM)
    getDanhSachPhieuXuat: async (req, res) => {
        try {
            const data = await giaoDichModel.getDanhSachPhieuXuat();
            return res.status(200).json({ data });
        } catch (error) {
            console.error("Lỗi lấy DS phiếu xuất:", error);
            return res.status(500).json({ error: "Lỗi lấy danh sách phiếu xuất!" });
        }
    },

    // 6. API: LẤY DANH SÁCH PHIẾU THU (MỚI THÊM)
    getDanhSachPhieuThu: async (req, res) => {
        try {
            const data = await giaoDichModel.getDanhSachPhieuThu();
            return res.status(200).json({ data });
        } catch (error) {
            console.error("Lỗi lấy DS phiếu thu:", error);
            return res.status(500).json({ error: "Lỗi lấy danh sách phiếu thu!" });
        }
    },

    // 7. API: THỐNG KÊ DASHBOARD (MỚI THÊM)
    getThongKe: async (req, res) => {
        try {
            const data = await giaoDichModel.getThongKe();
            return res.status(200).json(data);
        } catch (error) {
            console.error("Lỗi thống kê:", error);
            return res.status(500).json({ error: "Lỗi lấy dữ liệu thống kê!" });
        }
    },

    // 8. API: XÓA PHIẾU NHẬP (hoàn trả tồn kho)
    xoaPhieuNhap: async (req, res) => {
        try {
            const { id } = req.params;
            await giaoDichModel.xoaPhieuNhap(Number(id));
            await ghiLog(req.user?.username, 'Xóa phiếu nhập', `Xóa phiếu nhập hàng (Số phiếu: ${id}) - Tồn kho hoàn trả`);
            return res.status(200).json({ message: "Xóa phiếu nhập thành công! Tồn kho đã được hoàn trả." });
        } catch (error) {
            console.error("Lỗi xóa phiếu nhập:", error.message);
            return res.status(400).json({ error: error.message || "Lỗi xóa phiếu nhập!" });
        }
    },

    // 9. API: XÓA PHIẾU XUẤT (hoàn trả kho + nợ)
    xoaPhieuXuat: async (req, res) => {
        try {
            const { id } = req.params;
            await giaoDichModel.xoaPhieuXuat(Number(id));
            await ghiLog(req.user?.username, 'Xóa phiếu xuất', `Xóa phiếu xuất hàng (Số phiếu: ${id}) - Kho và nợ đã được hoàn trả`);
            return res.status(200).json({ message: "Xóa phiếu xuất thành công! Tồn kho và nợ đại lý đã được hoàn trả." });
        } catch (error) {
            console.error("Lỗi xóa phiếu xuất:", error.message);
            return res.status(400).json({ error: error.message || "Lỗi xóa phiếu xuất!" });
        }
    },

    // 10. API: XÓA PHIẾU THU (hoàn trả nợ)
    xoaPhieuThu: async (req, res) => {
        try {
            const { id } = req.params;
            await giaoDichModel.xoaPhieuThu(Number(id));
            await ghiLog(req.user?.username, 'Xóa phiếu thu', `Xóa phiếu thu tiền (Số phiếu: ${id}) - Nợ đại lý đã khôi phục`);
            return res.status(200).json({ message: "Xóa phiếu thu thành công! Nợ đại lý đã được khôi phục." });
        } catch (error) {
            console.error("Lỗi xóa phiếu thu:", error.message);
            return res.status(400).json({ error: error.message || "Lỗi xóa phiếu thu!" });
        }
    },

    // 11. API: CẬP NHẬT PHIẾU XUẤT
    capNhatPhieuXuat: async (req, res) => {
        try {
            const { id } = req.params;
            const { NgayLap, SoTienTra } = req.body;
            if (!NgayLap || SoTienTra === undefined) {
                return res.status(400).json({ error: "Thiếu thông tin ngày lập hoặc số tiền thanh toán!" });
            }
            await giaoDichModel.capNhatPhieuXuat(Number(id), NgayLap, Number(SoTienTra));
            await ghiLog(req.user?.username, 'Cập nhật phiếu xuất', `Cập nhật phiếu xuất hàng (Số phiếu: ${id}) - Số tiền trả mới: ${SoTienTra}`);
            return res.status(200).json({ message: "Cập nhật phiếu xuất thành công!" });
        } catch (error) {
            console.error("Lỗi cập nhật phiếu xuất:", error.message);
            return res.status(400).json({ error: error.message || "Lỗi cập nhật phiếu xuất!" });
        }
    },

    // 12. API: CẬP NHẬT PHIẾU THU
    capNhatPhieuThu: async (req, res) => {
        try {
            const { id } = req.params;
            const { NgayThuTien, SoTienThu } = req.body;
            if (!NgayThuTien || SoTienThu === undefined) {
                return res.status(400).json({ error: "Thiếu thông tin ngày thu tiền hoặc số tiền thu!" });
            }
            await giaoDichModel.capNhatPhieuThu(Number(id), NgayThuTien, Number(SoTienThu));
            await ghiLog(req.user?.username, 'Cập nhật phiếu thu', `Cập nhật phiếu thu tiền (Số phiếu: ${id}) - Số tiền thu mới: ${SoTienThu}`);
            return res.status(200).json({ message: "Cập nhật phiếu thu thành công!" });
        } catch (error) {
            console.error("Lỗi cập nhật phiếu thu:", error.message);
            return res.status(400).json({ error: error.message || "Lỗi cập nhật phiếu thu!" });
        }
    },

    // 13. API: CẬP NHẬT PHIẾU NHẬP
    capNhatPhieuNhap: async (req, res) => {
        try {
            const { id } = req.params;
            const { NgayLapPhieu } = req.body;
            if (!NgayLapPhieu) {
                return res.status(400).json({ error: "Thiếu thông tin ngày lập phiếu!" });
            }
            await giaoDichModel.capNhatPhieuNhap(Number(id), NgayLapPhieu);
            await ghiLog(req.user?.username, 'Cập nhật phiếu nhập', `Cập nhật ngày lập phiếu nhập (Số phiếu: ${id})`);
            return res.status(200).json({ message: "Cập nhật phiếu nhập thành công!" });
        } catch (error) {
            console.error("Lỗi cập nhật phiếu nhập:", error.message);
            return res.status(400).json({ error: error.message || "Lỗi cập nhật phiếu nhập!" });
        }
    }
};

module.exports = giaoDichController;