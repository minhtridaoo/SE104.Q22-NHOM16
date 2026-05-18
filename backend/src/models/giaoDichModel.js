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
    },

    // 5. Lấy danh sách Phiếu Nhập (MỚI THÊM)
    getDanhSachPhieuNhap: async () => {
        const sql = `
            SELECT p.SoPhieuNhap, p.NgayLapPhieu, p.TongTien,
                   ct.MaMatHang, ct.SoLuongNhap, ct.DonGiaNhap, ct.ThanhTien,
                   m.TenMatHang, d.TenDVT
            FROM PHIEUNHAPHANG p
            LEFT JOIN CT_PHIEUNHAPHANG ct ON p.SoPhieuNhap = ct.SoPhieuNhap
            LEFT JOIN MATHANG m ON ct.MaMatHang = m.MaMatHang
            LEFT JOIN DVT d ON m.MaDVT = d.MaDVT
            ORDER BY p.SoPhieuNhap DESC
        `;
        const [rows] = await db.query(sql);
        
        // Gom nhóm theo phiếu
        const phieuMap = {};
        for (let row of rows) {
            if (!phieuMap[row.SoPhieuNhap]) {
                phieuMap[row.SoPhieuNhap] = {
                    SoPhieuNhap: row.SoPhieuNhap,
                    NgayLapPhieu: row.NgayLapPhieu,
                    TongTien: row.TongTien,
                    chiTiet: []
                };
            }
            if (row.MaMatHang) {
                phieuMap[row.SoPhieuNhap].chiTiet.push({
                    MaMatHang: row.MaMatHang,
                    TenMatHang: row.TenMatHang,
                    TenDVT: row.TenDVT,
                    SoLuongNhap: row.SoLuongNhap,
                    DonGiaNhap: row.DonGiaNhap,
                    ThanhTien: row.ThanhTien
                });
            }
        }
        return Object.values(phieuMap);
    },

    // 6. Lấy danh sách Phiếu Xuất (MỚI THÊM)
    getDanhSachPhieuXuat: async () => {
        const sql = `
            SELECT p.SoPhieuXuat, p.MaDL, p.NgayLap, p.TongTien, p.SoTienTra, p.ConLai,
                   dl.TenDaiLy,
                   ct.MaMH, ct.SoLuongXuat, ct.ThanhTien AS ThanhTienCT,
                   m.TenMatHang, d.TenDVT
            FROM PHIEUXUATHANG p
            LEFT JOIN DAILY dl ON p.MaDL = dl.MaDaiLy
            LEFT JOIN CT_PHIEUXUATHANG ct ON p.SoPhieuXuat = ct.SoPhieuXuat
            LEFT JOIN MATHANG m ON ct.MaMH = m.MaMatHang
            LEFT JOIN DVT d ON m.MaDVT = d.MaDVT
            ORDER BY p.SoPhieuXuat DESC
        `;
        const [rows] = await db.query(sql);
        
        const phieuMap = {};
        for (let row of rows) {
            if (!phieuMap[row.SoPhieuXuat]) {
                phieuMap[row.SoPhieuXuat] = {
                    SoPhieuXuat: row.SoPhieuXuat,
                    MaDL: row.MaDL,
                    TenDaiLy: row.TenDaiLy,
                    NgayLap: row.NgayLap,
                    TongTien: row.TongTien,
                    SoTienTra: row.SoTienTra,
                    ConLai: row.ConLai,
                    chiTiet: []
                };
            }
            if (row.MaMH) {
                phieuMap[row.SoPhieuXuat].chiTiet.push({
                    MaMatHang: row.MaMH,
                    TenMatHang: row.TenMatHang,
                    TenDVT: row.TenDVT,
                    SoLuongXuat: row.SoLuongXuat,
                    ThanhTien: row.ThanhTienCT
                });
            }
        }
        return Object.values(phieuMap);
    },

    // 7. Lấy danh sách Phiếu Thu (MỚI THÊM)
    getDanhSachPhieuThu: async () => {
        const sql = `
            SELECT p.SoPhieuThu, p.MaDaiLy, p.NgayThuTien, p.SoTienThu,
                   dl.TenDaiLy
            FROM PHIEUTHUTIEN p
            LEFT JOIN DAILY dl ON p.MaDaiLy = dl.MaDaiLy
            ORDER BY p.SoPhieuThu DESC
        `;
        const [rows] = await db.query(sql);
        return rows;
    },

    // 8. Thống kê Dashboard (MỚI THÊM)
    getThongKe: async () => {
        const [daiLy] = await db.query('SELECT COUNT(*) as total FROM DAILY');
        const [matHang] = await db.query('SELECT COUNT(*) as total FROM MATHANG');
        const [phieuXuat] = await db.query(`
            SELECT COUNT(*) as total, COALESCE(SUM(TongTien), 0) as doanhThu
            FROM PHIEUXUATHANG 
            WHERE MONTH(NgayLap) = MONTH(CURDATE()) AND YEAR(NgayLap) = YEAR(CURDATE())
        `);
        return {
            tongDaiLy: daiLy[0].total,
            tongMatHang: matHang[0].total,
            phieuXuatThang: phieuXuat[0].total,
            doanhThuThang: phieuXuat[0].doanhThu
        };
    }
};

module.exports = giaoDichModel;