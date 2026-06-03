const db = require("../config/db");
const bcrypt = require("bcrypt");
const taiKhoanModel = {
  layDanhSachTaiKhoan: async () => {
    const [rows] = await db.query(
      "SELECT MaTaiKhoan, TenDangNhap, Quyen FROM TAIKHOAN"
    );
    return rows;
  },
  taoTaiKhoan: async (tenDangNhap, matKhau, quyen) => {
    const hash = await bcrypt.hash(matKhau, 10);
    const [result] = await db.query(
      "INSERT INTO TAIKHOAN (TenDangNhap, MatKhau, Quyen) VALUES (?, ?, ?)",
      [tenDangNhap, hash, quyen]
    );
    return result.insertId;
  },
  xoaTaiKhoan: async (maTaiKhoan) => {
    const [result] = await db.query(
      "DELETE FROM TAIKHOAN WHERE MaTaiKhoan = ?",
      [maTaiKhoan]
    );
    return result.affectedRows;
  },
  layQuyenTaiKhoan: async (maTaiKhoan) => {
    const [rows] = await db.query(
      "SELECT Quyen FROM TAIKHOAN WHERE MaTaiKhoan = ?",
      [maTaiKhoan]
    );
    return rows.length > 0 ? rows[0].Quyen : null;
  },
};
module.exports = taiKhoanModel;
