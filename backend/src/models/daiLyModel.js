const db = require('../config/db');

const demSoDaiLyTrongQuan = async (maQuan) => {
    const [rows] = await db.query('SELECT COUNT(*) as count FROM DAILY WHERE MaQuan = ?', [maQuan]);
    return rows[0].count; 
};

const themDaiLy = async (data) => {
    const { TenDL, MaLoaiDaiLy, DienThoai, DiaChi, MaQuan, NgayTiepNhan } = data;
    const TienNo = 0; // Mặc định nợ ban đầu là 0

    const sql = `INSERT INTO DAILY (TenDL, MaLoaiDaiLy, DienThoai, DiaChi, MaQuan, NgayTiepNhan, TienNo) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`;

    const [result] = await db.query(sql, [TenDL, MaLoaiDaiLy, DienThoai, DiaChi, MaQuan, NgayTiepNhan, TienNo]);
    return result;
};

const getDanhSachDaiLy = async () => {
    const sql = `SELECT d.*, q.TenQuan, l.TenLoai 
                 FROM DAILY d
                 JOIN QUAN q ON d.MaQuan = q.MaQuan
                 JOIN LOAIDAILY l ON d.MaLoaiDaiLy = l.MaLoaiDaily`;
    const [rows] = await db.query(sql);
    return rows;
};

module.exports = { demSoDaiLyTrongQuan, themDaiLy, getDanhSachDaiLy };