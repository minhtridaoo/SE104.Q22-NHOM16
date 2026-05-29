require("dotenv").config();
const bcrypt = require("bcrypt");
const db = require("../config/db");
async function createAccount() {
  const tenDangNhap = process.argv[2] || "admin";
  const matKhau = process.argv[3] || "123456";
  try {
    const hash = await bcrypt.hash(matKhau, 10);
    const [existing] = await db.query(
      "SELECT * FROM TAIKHOAN WHERE TenDangNhap = ?",
      [tenDangNhap],
    );
    if (existing.length > 0) {
      await db.query("UPDATE TAIKHOAN SET MatKhau = ? WHERE TenDangNhap = ?", [
        hash,
        tenDangNhap,
      ]);
      console.log(`✅ Đã cập nhật mật khẩu cho tài khoản: ${tenDangNhap}`);
    } else {
      await db.query(
        "INSERT INTO TAIKHOAN (TenDangNhap, MatKhau, Quyen) VALUES (?, ?, ?)",
        [tenDangNhap, hash, "ADMIN"],
      );
      console.log(
        `✅ Đã tạo tài khoản mới: ${tenDangNhap} / ${matKhau} (quyền ADMIN)`,
      );
    }
    console.log(`🔑 Hash: ${hash}`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    process.exit(1);
  }
}
createAccount();
