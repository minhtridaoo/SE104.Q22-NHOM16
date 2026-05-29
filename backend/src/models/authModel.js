const db = require("../config/db");
const bcrypt = require("bcrypt");
const authModel = {
  timTaiKhoan: async (tenDangNhap) => {
    const sql = "SELECT * FROM TAIKHOAN WHERE TenDangNhap = ?";
    const [rows] = await db.query(sql, [tenDangNhap]);
    return rows[0];
  },
  timTaiKhoanTheoId: async (maTaiKhoan) => {
    const sql = "SELECT * FROM TAIKHOAN WHERE MaTaiKhoan = ?";
    const [rows] = await db.query(sql, [maTaiKhoan]);
    return rows[0];
  },
  taoTaiKhoan: async (tenDangNhap, matKhau) => {
    const hash = await bcrypt.hash(matKhau, 10);
    const sql = "INSERT INTO TAIKHOAN (TenDangNhap, MatKhau) VALUES (?, ?)";
    const [result] = await db.query(sql, [tenDangNhap, hash]);
    return result.insertId;
  },
  soSanhMatKhau: async (matKhauNhapVao, hashTrongDB) => {
    return bcrypt.compare(matKhauNhapVao, hashTrongDB);
  },
  doiMatKhau: async (maTaiKhoan, matKhauMoi) => {
    const hash = await bcrypt.hash(matKhauMoi, 10);
    const [result] = await db.query(
      "UPDATE TAIKHOAN SET MatKhau = ? WHERE MaTaiKhoan = ?",
      [hash, maTaiKhoan],
    );
    return result;
  },
};
module.exports = authModel;
