const db = require("../config/db");
const danhMucModel = {
  getAllQuan: async () => {
    const sql = "SELECT MaQuan, TenQuan FROM QUAN ORDER BY MaQuan";
    const [rows] = await db.query(sql);
    return rows;
  },
  themQuan: async (tenQuan) => {
    const sql = "INSERT INTO QUAN (TenQuan) VALUES (?)";
    const [result] = await db.query(sql, [tenQuan]);
    return result;
  },
  capNhatQuan: async (maQuan, tenQuan) => {
    const sql = "UPDATE QUAN SET TenQuan = ? WHERE MaQuan = ?";
    const [result] = await db.query(sql, [tenQuan, maQuan]);
    return result;
  },
  xoaQuan: async (maQuan) => {
    const sql = "DELETE FROM QUAN WHERE MaQuan = ?";
    const [result] = await db.query(sql, [maQuan]);
    return result;
  },
  getAllLoaiDaiLy: async () => {
    const sql =
      "SELECT MaLoaiDaily, LoaiDaily, MoTa, NoToiDa FROM LOAIDAILY ORDER BY MaLoaiDaily";
    const [rows] = await db.query(sql);
    return rows;
  },
  themLoaiDaiLy: async (loaiDaily, moTa, noToiDa) => {
    const sql =
      "INSERT INTO LOAIDAILY (LoaiDaily, MoTa, NoToiDa) VALUES (?, ?, ?)";
    const [result] = await db.query(sql, [loaiDaily, moTa, noToiDa]);
    return result;
  },
  capNhatLoaiDaiLy: async (maLoaiDaily, loaiDaily, moTa, noToiDa) => {
    const sql =
      "UPDATE LOAIDAILY SET LoaiDaily = ?, MoTa = ?, NoToiDa = ? WHERE MaLoaiDaily = ?";
    const [result] = await db.query(sql, [
      loaiDaily,
      moTa,
      noToiDa,
      maLoaiDaily,
    ]);
    return result;
  },
  xoaLoaiDaiLy: async (maLoaiDaily) => {
    const sql = "DELETE FROM LOAIDAILY WHERE MaLoaiDaily = ?";
    const [result] = await db.query(sql, [maLoaiDaily]);
    return result;
  },
  getAllDVT: async () => {
    const sql = "SELECT MaDVT, TenDVT FROM DVT ORDER BY MaDVT";
    const [rows] = await db.query(sql);
    return rows;
  },
  themDVT: async (tenDVT) => {
    const sql = "INSERT INTO DVT (TenDVT) VALUES (?)";
    const [result] = await db.query(sql, [tenDVT]);
    return result;
  },
  capNhatDVT: async (maDVT, tenDVT) => {
    const sql = "UPDATE DVT SET TenDVT = ? WHERE MaDVT = ?";
    const [result] = await db.query(sql, [tenDVT, maDVT]);
    return result;
  },
  xoaDVT: async (maDVT) => {
    const sql = "DELETE FROM DVT WHERE MaDVT = ?";
    const [result] = await db.query(sql, [maDVT]);
    return result;
  },
  getAllMatHang: async () => {
    const sql = `
            SELECT m.MaMatHang, m.TenMatHang, m.MaDVT, m.DonGiaXuat, d.TenDVT,
                   GREATEST(0, COALESCE(Nhap.TongNhap, 0) - COALESCE(Xuat.TongXuat, 0)) AS SoLuongHang
            FROM MATHANG m
            LEFT JOIN DVT d ON m.MaDVT = d.MaDVT
            LEFT JOIN (
                SELECT ct.MaMatHang, SUM(ct.SoLuongNhap) as TongNhap
                FROM CT_PHIEUNHAPHANG ct
                JOIN PHIEUNHAPHANG p ON ct.SoPhieuNhap = p.SoPhieuNhap
                GROUP BY ct.MaMatHang
            ) Nhap ON m.MaMatHang = Nhap.MaMatHang
            LEFT JOIN (
                SELECT ctx.MaMH, SUM(ctx.SoLuongXuat) as TongXuat
                FROM CT_PHIEUXUATHANG ctx
                JOIN PHIEUXUATHANG px ON ctx.SoPhieuXuat = px.SoPhieuXuat
                GROUP BY ctx.MaMH
            ) Xuat ON m.MaMatHang = Xuat.MaMH
            ORDER BY m.MaMatHang
        `;
    const [rows] = await db.query(sql);
    return rows;
  },
  themMatHang: async (tenMatHang, maDVT) => {
    const sql =
      "INSERT INTO MATHANG (TenMatHang, MaDVT, SoLuongHang, DonGiaXuat) VALUES (?, ?, 0, 0)";
    const [result] = await db.query(sql, [tenMatHang, maDVT]);
    return result;
  },
  capNhatMatHang: async (maMatHang, tenMatHang, maDVT, donGiaXuat) => {
    const sql =
      "UPDATE MATHANG SET TenMatHang = ?, MaDVT = ?, DonGiaXuat = ? WHERE MaMatHang = ?";
    const [result] = await db.query(sql, [
      tenMatHang,
      maDVT,
      donGiaXuat,
      maMatHang,
    ]);
    return result;
  },
  xoaMatHang: async (maMatHang) => {
    const sql = "DELETE FROM MATHANG WHERE MaMatHang = ?";
    const [result] = await db.query(sql, [maMatHang]);
    return result;
  },
};
module.exports = danhMucModel;
