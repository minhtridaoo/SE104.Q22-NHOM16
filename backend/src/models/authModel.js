const db = require('../config/db');

const authModel = {
    // Tìm tài khoản bằng Tên Đăng Nhập
    timTaiKhoan: async (tenDangNhap) => {
        const sql = 'SELECT * FROM TAIKHOAN WHERE TenDangNhap = ?';
        const [rows] = await db.query(sql, [tenDangNhap]);
        return rows[0]; // Trả về tài khoản đầu tiên tìm thấy, không có thì ra undefined
    },

    // Tạo tài khoản mới
    taoTaiKhoan: async (tenDangNhap, matKhau) => {
        const sql = 'INSERT INTO TAIKHOAN (TenDangNhap, MatKhau) VALUES (?, ?)';
        const [result] = await db.query(sql, [tenDangNhap, matKhau]);
        return result.insertId;
    }
};

module.exports = authModel;