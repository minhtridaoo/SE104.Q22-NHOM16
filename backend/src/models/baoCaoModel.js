const db = require('../config/db');

const baoCaoModel = {
    // ==========================================
    // PHẦN 1: TÍNH TOÁN VÀ LƯU BÁO CÁO (POST)
    // ==========================================

    lapBaoCaoDoanhThu: async (thang, nam) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const sqlGomData = `
                SELECT MaDL AS MaDaiLy, COUNT(SoPhieuXuat) AS SoLuongPhieuXuat, SUM(TongTien) AS TongTriGia
                FROM PHIEUXUATHANG
                WHERE MONTH(NgayLap) = ? AND YEAR(NgayLap) = ?
                GROUP BY MaDL
            `;
            const [dsDoanhThuDaiLy] = await connection.query(sqlGomData, [thang, nam]);

            if (dsDoanhThuDaiLy.length === 0) {
                throw new Error("Không có dữ liệu xuất hàng nào trong tháng này để lập báo cáo!");
            }

            let tongDoanhThu = 0;
            for (let dt of dsDoanhThuDaiLy) {
                tongDoanhThu += dt.TongTriGia;
            }

            const [bcdt] = await connection.query(
                'INSERT INTO BCDT (Thang, Nam, TongDoanhThu) VALUES (?, ?, ?)',
                [thang, nam, tongDoanhThu]
            );
            const maBCDT = bcdt.insertId;

            for (let dt of dsDoanhThuDaiLy) {
                const tiLe = (dt.TongTriGia / tongDoanhThu) * 100;
                await connection.query(
                    'INSERT INTO CT_BCDT (MaBCDT, MaDaiLy, SoLuongPhieuXuat, TongTriGia, TiLe) VALUES (?, ?, ?, ?, ?)',
                    [maBCDT, dt.MaDaiLy, dt.SoLuongPhieuXuat, dt.TongTriGia, tiLe]
                );
            }

            await connection.commit();
            return { maBCDT, tongDoanhThu };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    lapBaoCaoCongNo: async (thang, nam) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const [danhSachDaiLy] = await connection.query('SELECT MaDaiLy, TienNo FROM DAILY');

            for (let daily of danhSachDaiLy) {
                const maDL = daily.MaDaiLy;
                const noCuoi = daily.TienNo;

                const [phieuXuat] = await connection.query(
                    'SELECT SUM(ConLai) AS TongNoThem FROM PHIEUXUATHANG WHERE MaDL = ? AND MONTH(NgayLap) = ? AND YEAR(NgayLap) = ?',
                    [maDL, thang, nam]
                );
                const noThem = phieuXuat[0].TongNoThem || 0;

                const [phieuThu] = await connection.query(
                    'SELECT SUM(SoTienThu) AS TongTraNo FROM PHIEUTHUTIEN WHERE MaDaiLy = ? AND MONTH(NgayThuTien) = ? AND YEAR(NgayThuTien) = ?',
                    [maDL, thang, nam]
                );
                const traNo = phieuThu[0].TongTraNo || 0;

                const phatSinh = noThem - traNo;
                const noDau = noCuoi - phatSinh;

                await connection.query(
                    'DELETE FROM BCCN WHERE MaDaiLy = ? AND Thang = ? AND Nam = ?',
                    [maDL, thang, nam]
                );

                await connection.query(
                    'INSERT INTO BCCN (MaDaiLy, Thang, Nam, NoDau, NoCuoi, PhatSinh) VALUES (?, ?, ?, ?, ?, ?)',
                    [maDL, thang, nam, noDau, noCuoi, phatSinh]
                );
            }

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // ==========================================
    // PHẦN 2: LẤY DỮ LIỆU BÁO CÁO RA XEM (GET)
    // ==========================================

    getBaoCaoDoanhThu: async (thang, nam) => {
        const sql = `
            SELECT 
                d.TenDaiLy,
                ct.SoLuongPhieuXuat,
                ct.TongTriGia,
                ct.TiLe
            FROM BCDT b
            JOIN CT_BCDT ct ON b.MaBCDT = ct.MaBCDT
            JOIN DAILY d ON ct.MaDaiLy = d.MaDaiLy
            WHERE b.Thang = ? AND b.Nam = ?
        `;
        const [rows] = await db.query(sql, [thang, nam]);
        return rows;
    },

    getBaoCaoCongNo: async (thang, nam) => {
        const sql = `
            SELECT 
                d.TenDaiLy,
                b.NoDau,
                b.PhatSinh,
                b.NoCuoi
            FROM BCCN b
            JOIN DAILY d ON b.MaDaiLy = d.MaDaiLy
            WHERE b.Thang = ? AND b.Nam = ?
        `;
        const [rows] = await db.query(sql, [thang, nam]);
        return rows;
    }
};

module.exports = baoCaoModel;