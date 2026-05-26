// File: src/models/daiLyModel.js — Model xử lý Đại Lý
const db = require('../config/db');

const daiLyModel = {
    // 1. Đếm số đại lý hiện có trong một Quận (Phục vụ QĐ1)
    demSoDaiLyTrongQuan: async (maQuan) => {
        const sql = 'SELECT COUNT(*) as soLuong FROM DAILY WHERE MaQuan = ?';
        const [rows] = await db.query(sql, [maQuan]);
        return rows[0].soLuong;
    },

    // 2. Thêm đại lý mới vào Database
    themDaiLy: async (data) => {
        const sql = `
            INSERT INTO DAILY (LoaiDaily, TenDaiLy, DienThoai, DiaChi, NgayTiepNhan, MaQuan, Email, TienNo)
            VALUES (?, ?, ?, ?, ?, ?, ?, 0)
        `;
        const [result] = await db.query(sql, [
            data.LoaiDaily,
            data.TenDaiLy,
            data.DienThoai || null,
            data.DiaChi || null,
            data.NgayTiepNhan || new Date().toISOString().split('T')[0],
            data.MaQuan,
            data.Email
        ]);
        return result;
    },

    // 3. Lấy danh sách tất cả đại lý (có JOIN thông tin Quận + Loại)
    getDanhSachDaiLy: async () => {
        const sql = `
            SELECT 
                d.MaDaiLy, d.TenDaiLy, d.DienThoai, d.DiaChi, d.NgayTiepNhan, d.Email, d.TienNo,
                l.MaLoaiDaily, l.LoaiDaily, l.LoaiDaily AS TenLoaiDaily, l.NoToiDa,
                q.MaQuan, q.TenQuan
            FROM DAILY d
            LEFT JOIN LOAIDAILY l ON d.LoaiDaily = l.MaLoaiDaily
            LEFT JOIN QUAN q ON d.MaQuan = q.MaQuan
            ORDER BY d.MaDaiLy DESC
        `;
        const [rows] = await db.query(sql);
        return rows;
    },

    // 4. Tìm đại lý theo ID
    timDaiLyTheoId: async (maDaiLy) => {
        const sql = `
            SELECT 
                d.MaDaiLy, d.TenDaiLy, d.DienThoai, d.DiaChi, d.NgayTiepNhan, d.Email, d.TienNo,
                l.MaLoaiDaily, l.LoaiDaily, l.LoaiDaily AS TenLoaiDaily, l.NoToiDa,
                q.MaQuan, q.TenQuan
            FROM DAILY d
            LEFT JOIN LOAIDAILY l ON d.LoaiDaily = l.MaLoaiDaily
            LEFT JOIN QUAN q ON d.MaQuan = q.MaQuan
            WHERE d.MaDaiLy = ?
        `;
        const [rows] = await db.query(sql, [maDaiLy]);
        return rows.length > 0 ? rows[0] : null;
    },

    // 5. Cập nhật thông tin đại lý
    capNhatDaiLy: async (maDaiLy, data) => {
        const sql = `
            UPDATE DAILY 
            SET LoaiDaily = ?, TenDaiLy = ?, DienThoai = ?, DiaChi = ?, MaQuan = ?, Email = ?
            WHERE MaDaiLy = ?
        `;
        const [result] = await db.query(sql, [
            data.LoaiDaily,
            data.TenDaiLy,
            data.DienThoai || null,
            data.DiaChi || null,
            data.MaQuan,
            data.Email,
            maDaiLy
        ]);
        return result;
    },

    // 6. Xóa đại lý (Xóa dây chuyền liên quan)
    xoaDaiLy: async (maDaiLy) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // 1. Lấy danh sách phiếu xuất của đại lý
            const [phieuXuats] = await connection.query(
                'SELECT SoPhieuXuat FROM PHIEUXUATHANG WHERE MaDL = ?',
                [maDaiLy]
            );

            // 2. Xóa chi tiết các phiếu xuất này
            for (let px of phieuXuats) {
                await connection.query(
                    'DELETE FROM CT_PHIEUXUATHANG WHERE SoPhieuXuat = ?',
                    [px.SoPhieuXuat]
                );
            }

            // 3. Xóa các phiếu xuất
            await connection.query(
                'DELETE FROM PHIEUXUATHANG WHERE MaDL = ?',
                [maDaiLy]
            );

            // 4. Xóa phiếu thu tiền
            await connection.query(
                'DELETE FROM PHIEUTHUTIEN WHERE MaDaiLy = ?',
                [maDaiLy]
            );

            // 5. Xóa chi tiết báo cáo doanh thu
            await connection.query(
                'DELETE FROM CT_BCDT WHERE MaDaiLy = ?',
                [maDaiLy]
            );

            // 6. Xóa báo cáo công nợ
            await connection.query(
                'DELETE FROM BCCN WHERE MaDaiLy = ?',
                [maDaiLy]
            );

            // 7. Xóa đại lý
            const [result] = await connection.query(
                'DELETE FROM DAILY WHERE MaDaiLy = ?',
                [maDaiLy]
            );

            await connection.commit();
            return result;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
};

module.exports = daiLyModel;
