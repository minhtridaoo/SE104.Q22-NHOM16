const db = require('../config/db');

const demSoDaiLyTrongQuan = async (maQuan) => {
    const [rows] = await db.query('SELECT COUNT(*) as count FROM DAILY WHERE MaQuan = ?', [maQuan]);
    return rows[0].count;
};

const themDaiLy = async (data) => {
    // ĐÃ SỬA: Đổi MaLoaiDaily thành LoaiDaily và THÊM Email vào
    const { TenDaiLy, LoaiDaily, DienThoai, DiaChi, MaQuan, NgayTiepNhan, Email } = data;
    const TienNo = 0; // Mặc định nợ ban đầu là 0

    // ĐÃ SỬA: Câu SQL khớp 100% với các cột trong DB SE104
    const sql = `INSERT INTO DAILY (TenDaiLy, LoaiDaily, DienThoai, DiaChi, MaQuan, NgayTiepNhan, Email, TienNo) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    const [result] = await db.query(sql, [TenDaiLy, LoaiDaily, DienThoai, DiaChi, MaQuan, NgayTiepNhan, Email, TienNo]);
    return result;
};

const getDanhSachDaiLy = async () => {
    // ĐÃ SỬA: Sửa lại điều kiện JOIN thành d.LoaiDaily
    const sql = `
        SELECT d.*, q.TenQuan, l.LoaiDaily AS TenLoaiDaily 
        FROM DAILY d
        JOIN QUAN q ON d.MaQuan = q.MaQuan
        JOIN LOAIDAILY l ON d.LoaiDaily = l.MaLoaiDaily
    `;
    const [rows] = await db.query(sql);
    return rows;
};

module.exports = {
    demSoDaiLyTrongQuan,
    themDaiLy,
    getDanhSachDaiLy
};