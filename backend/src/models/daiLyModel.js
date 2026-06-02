const db = require("../config/db");
const daiLyModel = {
  demSoDaiLyTrongQuan: async (maQuan) => {
    const sql = "SELECT COUNT(*) as soLuong FROM DAILY WHERE MaQuan = ? AND TrangThai = 1";
    const [rows] = await db.query(sql, [maQuan]);
    return rows[0].soLuong;
  },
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
      data.NgayTiepNhan || new Date().toISOString().split("T")[0],
      data.MaQuan,
      data.Email,
    ]);
    return result;
  },
  getDanhSachDaiLy: async () => {
    const sql = `
            SELECT 
                d.MaDaiLy, d.TenDaiLy, d.DienThoai, d.DiaChi, d.NgayTiepNhan, d.Email, d.TienNo, d.TrangThai,
                l.MaLoaiDaily, l.LoaiDaily, l.LoaiDaily AS TenLoaiDaily, l.NoToiDa,
                q.MaQuan, q.TenQuan
            FROM DAILY d
            LEFT JOIN LOAIDAILY l ON d.LoaiDaily = l.MaLoaiDaily
            LEFT JOIN QUAN q ON d.MaQuan = q.MaQuan
            WHERE d.TrangThai = 1
            ORDER BY d.MaDaiLy DESC
        `;
    const [rows] = await db.query(sql);
    return rows;
  },
  timDaiLyTheoId: async (maDaiLy) => {
    const sql = `
            SELECT 
                d.MaDaiLy, d.TenDaiLy, d.DienThoai, d.DiaChi, d.NgayTiepNhan, d.Email, d.TienNo, d.TrangThai,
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
      maDaiLy,
    ]);
    return result;
  },
  xoaDaiLy: async (maDaiLy) => {
    const sql = "UPDATE DAILY SET TrangThai = 0 WHERE MaDaiLy = ?";
    const [result] = await db.query(sql, [maDaiLy]);
    return result;
  },
};
module.exports = daiLyModel;
