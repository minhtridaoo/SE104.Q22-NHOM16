const authModel = require('../models/authModel');
const jwt = require('jsonwebtoken');
const { ghiLog } = require('../helpers/logger');
require('dotenv').config();

const SECRET = process.env.JWT_SECRET || 'se104-nhom16-secret-key-2024';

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

            // Lưu vào DB (mật khẩu sẽ được hash bởi Model)
            await authModel.taoTaiKhoan(tenDangNhap, matKhau);
            await ghiLog(req.user?.username || tenDangNhap, 'Đăng ký tài khoản', `Đăng ký tài khoản mới: ${tenDangNhap}`);

            return res.status(200).json({ message: "Đăng ký tài khoản thành công!" });

        } catch (error) {
            console.error("Lỗi Đăng ký:", error);
            return res.status(500).json({ error: "Lỗi Server!" });
        }
    },

    // 2. API Đăng Nhập (Trả về JWT Token)
    dangNhap: async (req, res) => {
        try {
            const { tenDangNhap, matKhau } = req.body;

            if (!tenDangNhap || !matKhau) {
                return res.status(400).json({ error: "Vui lòng nhập đầy đủ thông tin!" });
            }

            // Móc Database ra tìm
            const user = await authModel.timTaiKhoan(tenDangNhap);

            if (!user) {
                return res.status(401).json({ error: "Sai tên đăng nhập hoặc mật khẩu!" });
            }

            // So sánh mật khẩu bằng bcrypt
            const isMatch = await authModel.soSanhMatKhau(matKhau, user.MatKhau);
            if (!isMatch) {
                return res.status(401).json({ error: "Sai tên đăng nhập hoặc mật khẩu!" });
            }

            // Tạo JWT Token (chứa id, username và quyền, hết hạn sau 24h)
            const token = jwt.sign(
                { id: user.MaTaiKhoan, username: user.TenDangNhap, quyen: user.Quyen },
                SECRET,
                { expiresIn: '24h' }
            );

            await ghiLog(user.TenDangNhap, 'Đăng nhập', `Đăng nhập hệ thống thành công`);

            // Trả về token + thông tin cho Frontend
            return res.status(200).json({
                message: "Đăng nhập thành công!",
                token: token,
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
    },

    // 3. API Đổi Mật Khẩu (cần đăng nhập)
    doiMatKhau: async (req, res) => {
        try {
            const { matKhauCu, matKhauMoi } = req.body;
            const maTaiKhoan = req.user?.id; // Lấy từ JWT middleware

            if (!matKhauCu || !matKhauMoi) {
                return res.status(400).json({ error: "Vui lòng nhập đầy đủ mật khẩu cũ và mới!" });
            }

            if (matKhauMoi.length < 4) {
                return res.status(400).json({ error: "Mật khẩu mới phải có ít nhất 4 ký tự!" });
            }

            // Tìm tài khoản hiện tại (dùng authModel thay vì query trực tiếp)
            const user = await authModel.timTaiKhoanTheoId(maTaiKhoan);
            if (!user) return res.status(404).json({ error: "Không tìm thấy tài khoản!" });

            // So sánh mật khẩu cũ
            const isMatch = await authModel.soSanhMatKhau(matKhauCu, user.MatKhau);
            if (!isMatch) {
                return res.status(400).json({ error: "Mật khẩu cũ không chính xác!" });
            }

            // Đổi mật khẩu
            await authModel.doiMatKhau(maTaiKhoan, matKhauMoi);
            await ghiLog(user.TenDangNhap, 'Đổi mật khẩu', `Đổi mật khẩu tài khoản thành công`);
            return res.status(200).json({ message: "Đổi mật khẩu thành công!" });

        } catch (error) {
            console.error("Lỗi Đổi mật khẩu:", error);
            return res.status(500).json({ error: "Lỗi Server!" });
        }
    }
};

module.exports = authController;