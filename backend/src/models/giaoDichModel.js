const db = require('../config/db');

const giaoDichModel = {
    // 1. Lập Phiếu Nhập
    lapPhieuNhap: async (ngayLap, tongTien, chiTietNhap) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Insert Phiếu Nhập
            const [phieu] = await connection.query(
                'INSERT INTO PHIEUNHAPHANG (NgayLapPhieu, TongTien) VALUES (?, ?)',
                [ngayLap, tongTien]
            );
            const soPhieuNhap = phieu.insertId;

            // Insert Chi Tiết Nhập & Cập nhật kho
            for (let item of chiTietNhap) {
                await connection.query(
                    'INSERT INTO CT_PHIEUNHAPHANG (SoPhieuNhap, MaMatHang, SoLuongNhap, DonGiaNhap, ThanhTien) VALUES (?, ?, ?, ?, ?)',
                    [soPhieuNhap, item.MaMatHang, item.SoLuongNhap, item.DonGiaNhap, item.ThanhTien]
                );

                // Cập nhật tăng SoLuongHang
                await connection.query(
                    'UPDATE MATHANG SET SoLuongHang = SoLuongHang + ? WHERE MaMatHang = ?',
                    [item.SoLuongNhap, item.MaMatHang]
                );
            }

            await connection.commit();
            return soPhieuNhap;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 2. Lập Phiếu Xuất
    lapPhieuXuat: async (maDL, ngayXuat, tongTien, soTienTra, conLai, chiTietXuat) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Insert Phiếu Xuất (Khớp các cột MaDL, NgayLap, TongTien, SoTienTra, ConLai)
            const [phieu] = await connection.query(
                'INSERT INTO PHIEUXUATHANG (MaDL, NgayLap, TongTien, SoTienTra, ConLai) VALUES (?, ?, ?, ?, ?)',
                [maDL, ngayXuat, tongTien, soTienTra, conLai]
            );
            const maPhieuXuat = phieu.insertId;

            for (let item of chiTietXuat) {
                // Kiểm tra kho trước
                const [hang] = await connection.query('SELECT SoLuongHang FROM MATHANG WHERE MaMatHang = ? FOR UPDATE', [item.MaMatHang]);
                if (hang[0].SoLuongHang < item.SoLuongXuat) throw new Error(`Mặt hàng ${item.MaMatHang} không đủ tồn kho!`);

                // Insert Chi Tiết Xuất (Bỏ DonGiaXuat vì DB không có)
                await connection.query(
                    'INSERT INTO CT_PHIEUXUATHANG (SoPhieuXuat, MaMH, SoLuongXuat, ThanhTien) VALUES (?, ?, ?, ?)',
                    [maPhieuXuat, item.MaMatHang, item.SoLuongXuat, item.ThanhTien]
                );

                // Cập nhật giảm SoLuongHang
                await connection.query(
                    'UPDATE MATHANG SET SoLuongHang = SoLuongHang - ? WHERE MaMatHang = ?',
                    [item.SoLuongXuat, item.MaMatHang]
                );
            }

            // Cập nhật tăng nợ cho đại lý (Chỉ nợ phần ConLai)
            await connection.query('UPDATE DAILY SET TienNo = TienNo + ? WHERE MaDaiLy = ?', [conLai, maDL]);

            await connection.commit();
            return maPhieuXuat;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 3. Lập Phiếu Thu Tiền
    lapPhieuThu: async (maDL, ngayThu, soTienThu) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Chuẩn 3 cột của DB
            const [phieu] = await connection.query(
                'INSERT INTO PHIEUTHUTIEN (MaDaiLy, NgayThuTien, SoTienThu) VALUES (?, ?, ?)',
                [maDL, ngayThu, soTienThu]
            );

            // Giảm nợ
            await connection.query('UPDATE DAILY SET TienNo = TienNo - ? WHERE MaDaiLy = ?', [soTienThu, maDL]);

            await connection.commit();
            return phieu.insertId;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 4. Lấy thông tin Nợ
    layThongTinDaiLy: async (maDL) => {
        const sql = `
            SELECT d.TienNo, l.NoToiDa
            FROM DAILY d
            JOIN LOAIDAILY l ON d.LoaiDaily = l.MaLoaiDaily
            WHERE d.MaDaiLy = ?
        `;
        const [rows] = await db.query(sql, [maDL]);
        return rows.length > 0 ? rows[0] : null;
    }
};

module.exports = giaoDichModel;