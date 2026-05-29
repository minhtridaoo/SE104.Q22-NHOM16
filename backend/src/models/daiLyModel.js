const db = require("../config/db");
const daiLyModel = {
  demSoDaiLyTrongQuan: async (maQuan) => {
    const sql = "SELECT COUNT(*) as soLuong FROM DAILY WHERE MaQuan = ?";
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
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [phieuXuats] = await connection.query(
        "SELECT SoPhieuXuat FROM PHIEUXUATHANG WHERE MaDL = ?",
        [maDaiLy],
      );
      for (let px of phieuXuats) {
        await connection.query(
          "DELETE FROM CT_PHIEUXUATHANG WHERE SoPhieuXuat = ?",
          [px.SoPhieuXuat],
        );
      }
      await connection.query("DELETE FROM PHIEUXUATHANG WHERE MaDL = ?", [
        maDaiLy,
      ]);
      await connection.query("DELETE FROM PHIEUTHUTIEN WHERE MaDaiLy = ?", [
        maDaiLy,
      ]);
      await connection.query("DELETE FROM CT_BCDT WHERE MaDaiLy = ?", [
        maDaiLy,
      ]);
      await connection.query("DELETE FROM BCCN WHERE MaDaiLy = ?", [maDaiLy]);
      const [result] = await connection.query(
        "DELETE FROM DAILY WHERE MaDaiLy = ?",
        [maDaiLy],
      );
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },
};
module.exports = daiLyModel;
