const db = require("../config/db");
const daiLyModel = {
  demSoDaiLyTrongQuan: async (maQuan) => {
    const sql =
      "SELECT COUNT(*) as soLuong FROM DAILY WHERE MaQuan = ? AND TrangThai = 1";
    const [rows] = await db.query(sql, [maQuan]);
    return rows[0].soLuong;
  },
  themDaiLy: async (data) => {
    const sql = `
            INSERT INTO DAILY (LoaiDaily, TenDaiLy, DienThoai, DiaChi, NgayTiepNhan, MaQuan, Email, TienNo)
            VALUES (?, ?, ?, ?, ?, ?, ?, 0)
        `;
    // Debug logging to help trace insertion issues on different environments
    try {
      console.log("[DEBUG] Inserting DAILY with data:", data);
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
    } catch (err) {
      console.error(
        "[DEBUG] Error inserting DAILY:",
        err && err.message ? err.message : err,
      );
      throw err;
    }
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
  timDaiLyTheoEmail: async (email) => {
    const sql = `SELECT * FROM DAILY WHERE Email = ? AND TrangThai = 1`;
    const [rows] = await db.query(sql, [email]);
    return rows.length > 0 ? rows[0] : null;
  },
  timDaiLyTheoDienThoai: async (dienThoai) => {
    // 1. JS: Ép chuỗi và gọt sạch MỌI KÝ TỰ không phải là số (dấu cách, gạch ngang, dấu chấm...)
    const sdtSach = String(dienThoai).replace(/[^0-9]/g, "");

    // 2. SQL: Dùng REPLACE để xóa sạch dấu cách và gạch ngang ở giữa các số trong DB.
    // Mình tạm GỠ BỎ cái TrangThai = 1 để đảm bảo lôi ra được tất cả các đại lý đã từng tồn tại nhé!
    const sql = `
      SELECT * FROM DAILY 
      WHERE REPLACE(REPLACE(REPLACE(DienThoai, ' ', ''), '-', ''), '.', '') = ?
    `;

    const [rows] = await db.query(sql, [sdtSach]);
    return rows.length > 0 ? rows[0] : null;
  },
  timDaiLyTheoDiaChiVaQuan: async (diaChi, maQuan) => {
    // Dùng JavaScript gọt sạch khoảng trắng dư thừa
    const dc = String(diaChi).trim();

    // Bỏ hàm LOWER() đi vì MySQL tự biết so sánh không phân biệt hoa thường
    const sql = `
      SELECT * FROM DAILY
      WHERE TRIM(DiaChi) = ?
      AND MaQuan = ?
      AND TrangThai = 1
    `;
    const [rows] = await db.query(sql, [dc, maQuan]);

    return rows.length > 0 ? rows[0] : null;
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
