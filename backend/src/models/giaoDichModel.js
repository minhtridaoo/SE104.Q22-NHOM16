const db = require('../config/db');

const giaoDichModel = {
    // Lấy thông tin đại lý (để check Nợ tối đa)
    layThongTinDaiLy: async (maDaiLy) => {
        const sql = `
            SELECT d.TienNo, l.NoToiDa 
            FROM DAILY d 
            JOIN LOAIDAILY l ON d.LoaiDaily = l.MaLoaiDaily 
            WHERE d.MaDaiLy = ?
        `;
        const [rows] = await db.query(sql, [maDaiLy]);
        return rows[0];
    },

    // Lập phiếu xuất hàng (Tuyệt chiêu Transaction)
    lapPhieuXuat: async (maDaiLy, ngayLapPhieu, danhSachHang) => {
        const connection = await db.getConnection(); // Lấy 1 kết nối riêng
        try {
            await connection.beginTransaction(); // Bắt đầu chuỗi liên hoàn

            let tongTienPhieu = 0;

            // 1. Tạo 1 tờ Phiếu Xuất Hàng trống (Lấy SoPhieuXuat)
            const sqlPhieu = 'INSERT INTO PHIEUXUATHANG (MaDaiLy, NgayLapPhieu, TongTien) VALUES (?, ?, 0)';
            const [phieuResult] = await connection.query(sqlPhieu, [maDaiLy, ngayLapPhieu]);
            const soPhieuXuat = phieuResult.insertId;

            // 2. Lặp qua từng món hàng Frontend gửi lên để xử lý
            for (let item of danhSachHang) {
                const { maMatHang, soLuongXuat } = item;

                // Lấy đơn giá xuất và tồn kho hiện tại
                const [hangHoa] = await connection.query('SELECT SoLuongTon, DonGiaXuat FROM MATHANG WHERE MaMatHang = ?', [maMatHang]);
                if (!hangHoa[0] || hangHoa[0].SoLuongTon < soLuongXuat) {
                    throw new Error(`Mặt hàng mã ${maMatHang} không đủ số lượng tồn kho!`);
                }

                const donGia = hangHoa[0].DonGiaXuat;
                const thanhTien = soLuongXuat * donGia;
                tongTienPhieu += thanhTien;

                // Lưu vào Chi Tiết Phiếu Xuất (CT_PXH)
                const sqlCT = 'INSERT INTO CT_PXH (SoPhieuXuat, MaMH, SoLuongXuat, DonGia, ThanhTien) VALUES (?, ?, ?, ?, ?)';
                await connection.query(sqlCT, [soPhieuXuat, maMatHang, soLuongXuat, donGia, thanhTien]);

                // Trừ số lượng tồn kho
                await connection.query('UPDATE MATHANG SET SoLuongTon = SoLuongTon - ? WHERE MaMatHang = ?', [soLuongXuat, maMatHang]);
            }

            // 3. Cập nhật lại Tổng Tiền cho tờ Phiếu Xuất
            await connection.query('UPDATE PHIEUXUATHANG SET TongTien = ? WHERE SoPhieuXuat = ?', [tongTienPhieu, soPhieuXuat]);

            // 4. Cộng thêm tiền nợ cho Đại lý
            await connection.query('UPDATE DAILY SET TienNo = TienNo + ? WHERE MaDaiLy = ?', [tongTienPhieu, maDaiLy]);

            await connection.commit(); // Thành công! Lưu tất cả vào Database
            return soPhieuXuat;

        } catch (error) {
            await connection.rollback(); // Nếu có lỗi, HỦY BỎ toàn bộ thay đổi!
            throw error;
        } finally {
            connection.release(); // Trả kết nối lại cho hệ thống
        }
    }
};

module.exports = giaoDichModel;