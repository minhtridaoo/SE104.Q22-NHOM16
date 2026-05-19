const db = require('../config/db');
const bcrypt = require('bcrypt');

const authModel = {
    // Tìm tài khoản bằng Tên Đăng Nhập
    timTaiKhoan: async (tenDangNhap) => {
        const sql = 'SELECT * FROM TAIKHOAN WHERE TenDangNhap = ?';
        const [rows] = await db.query(sql, [tenDangNhap]);
        return rows[0]; // Trả về tài khoản đầu tiên tìm thấy, không có thì ra undefined
    },

    // Tìm tài khoản bằng ID (Mã Tài Khoản)
    timTaiKhoanTheoId: async (maTaiKhoan) => {
        const sql = 'SELECT * FROM TAIKHOAN WHERE MaTaiKhoan = ?';
        const [rows] = await db.query(sql, [maTaiKhoan]);
        return rows[0];
    },

    // Tạo tài khoản mới (Hash mật khẩu bằng bcrypt)
    taoTaiKhoan: async (tenDangNhap, matKhau) => {
        const hash = await bcrypt.hash(matKhau, 10);
        const sql = 'INSERT INTO TAIKHOAN (TenDangNhap, MatKhau) VALUES (?, ?)';
        const [result] = await db.query(sql, [tenDangNhap, hash]);
        return result.insertId;
    },

    // So sánh mật khẩu nhập vào với hash trong DB
    soSanhMatKhau: async (matKhauNhapVao, hashTrongDB) => {
        return bcrypt.compare(matKhauNhapVao, hashTrongDB);
    },

    // Đổi mật khẩu
    doiMatKhau: async (maTaiKhoan, matKhauMoi) => {
        const hash = await bcrypt.hash(matKhauMoi, 10);
        const [result] = await db.query('UPDATE TAIKHOAN SET MatKhau = ? WHERE MaTaiKhoan = ?', [hash, maTaiKhoan]);
        return result;
    }
};

module.exports = authModel;