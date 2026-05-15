const db = require('../config/db');

const daiLyModel = {
    // 1. Đếm số lượng đại lý hiện có trong 1 Quận (Để check QĐ1)
    demSoDaiLyTrongQuan: async (maQuan) => {
        const sql = 'SELECT COUNT(*) as count FROM DAILY WHERE MaQuan = ?';
        const [rows] = await db.query(sql, [maQuan]);
        return rows[0].count;
    },

    // 2. Thêm Đại lý mới vào Database
    themDaiLy: async (data) => {
        const { loaiDaily, tenDaiLy, dienThoai, diaChi, ngayTiepNhan, maQuan, email } = data;
        const tienNo = 0; // Mặc định cột TienNo = 0 theo DB

        // Lệnh INSERT bám sát 100% các cột trong bảng DAILY của file SQL
        const sql = `INSERT INTO DAILY 
            (LoaiDaily, TenDaiLy, DienThoai, DiaChi, NgayTiepNhan, MaQuan, Email, TienNo) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

        const [result] = await db.query(sql, [
            loaiDaily, tenDaiLy, dienThoai, diaChi, ngayTiepNhan, maQuan, email, tienNo
        ]);
        return result;
    },

    // 3. Lấy danh sách đại lý (JOIN 3 bảng: DAILY, QUAN, LOAIDAILY)
    layDanhSachDaiLy: async () => {
        const sql = `
            SELECT 
                d.MaDaiLy, d.TenDaiLy, d.DienThoai, d.DiaChi, d.NgayTiepNhan, d.Email, d.TienNo,
                q.TenQuan, 
                l.LoaiDaily AS TenLoai
            FROM DAILY d
            LEFT JOIN QUAN q ON d.MaQuan = q.MaQuan
            LEFT JOIN LOAIDAILY l ON d.LoaiDaily = l.MaLoaiDaily
            ORDER BY d.MaDaiLy DESC;
        `;
        const [rows] = await db.query(sql);
        return rows;
    }
};

module.exports = daiLyModel;