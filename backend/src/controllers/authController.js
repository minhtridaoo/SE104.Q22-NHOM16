const authModel = require('../models/authModel');

const authController = {
    // 1. API Đăng Ký Tài Khoản
    dangKy: async (req, res) => {
        try {
            const { tenDangNhap, matKhau } = req.body;

            if (!tenDangNhap || !matKhau) {
                return res.status(400).json({ error: "Thiếu tên đăng nhập hoặc mật khẩu!" });
            }

            // Kiểm tra xem tên đăng nhập đã ai xài chưa
            const userTonTai = await authModel.timTaiKhoan(tenDangNhap);
            if (userTonTai) {
                return res.status(400).json({ error: "Tên đăng nhập này đã có người sử dụng!" });
            }

            // Lưu vào DB
            await authModel.taoTaiKhoan(tenDangNhap, matKhau);

            return res.status(200).json({ message: "Đăng ký tài khoản thành công!" });

        } catch (error) {
            console.error("Lỗi Đăng ký:", error);
            return res.status(500).json({ error: "Lỗi Server!" });
        }
    },

    // 2. API Đăng Nhập
    dangNhap: async (req, res) => {
        try {
            const { tenDangNhap, matKhau } = req.body;

            if (!tenDangNhap || !matKhau) {
                return res.status(400).json({ error: "Vui lòng nhập đầy đủ thông tin!" });
            }

            // Móc Database ra tìm
            const user = await authModel.timTaiKhoan(tenDangNhap);

            // Kiểm tra xem user có tồn tại không VÀ mật khẩu có khớp không
            if (!user || user.MatKhau !== matKhau) {
                return res.status(401).json({ error: "Sai tên đăng nhập hoặc mật khẩu!" });
            }

            // Trả về thông tin cho Frontend (KHÔNG trả về mật khẩu nha)
            return res.status(200).json({
                message: "Đăng nhập thành công!",
                thongTinUser: {
                    id: user.MaTaiKhoan,
                    ten: user.TenDangNhap,
                    quyen: user.Quyen
                }
            });

        } catch (error) {
            console.error("Lỗi Đăng nhập:", error);
            return res.status(500).json({ error: "Lỗi Server!" });
        }
    }
};

module.exports = authController;