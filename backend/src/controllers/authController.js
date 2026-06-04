const authModel = require("../models/authModel");
const jwt = require("jsonwebtoken");
const { ghiLog } = require("../helpers/logger");
require("dotenv").config();
const SECRET = process.env.JWT_SECRET || "se104-nhom16-secret-key-2024";
const authController = {
  dangKy: async (req, res) => {
    try {
      const { tenDangNhap, matKhau } = req.body;
      if (!tenDangNhap || !matKhau) {
        return res
          .status(400)
          .json({ error: "Thiếu tên đăng nhập hoặc mật khẩu!" });
      }
      if (matKhau.length < 4) {
        return res
          .status(400)
          .json({ error: "Mật khẩu phải có ít nhất 4 ký tự!" });
      }
      const userTonTai = await authModel.timTaiKhoan(tenDangNhap);
      if (userTonTai) {
        return res
          .status(400)
          .json({ error: "Tên đăng nhập này đã tồn tại trong hệ thống!" });
      }
      await authModel.taoTaiKhoan(tenDangNhap, matKhau);
      await ghiLog(
        req.user?.username || tenDangNhap,
        "Đăng ký tài khoản",
        `Đăng ký tài khoản mới: ${tenDangNhap}`,
      );
      return res.status(200).json({ message: "Đăng ký tài khoản thành công!" });
    } catch (error) {
      console.error("Lỗi Đăng ký:", error);
      return res.status(500).json({ error: "Lỗi Server!" });
    }
  },
  dangNhap: async (req, res) => {
    try {
      const { tenDangNhap, matKhau } = req.body;
      if (!tenDangNhap || !matKhau) {
        return res
          .status(400)
          .json({ error: "Vui lòng nhập đầy đủ thông tin!" });
      }
      const user = await authModel.timTaiKhoan(tenDangNhap);
      if (!user) {
        return res
          .status(401)
          .json({ error: "Sai tên đăng nhập hoặc mật khẩu!" });
      }
      const isMatch = await authModel.soSanhMatKhau(matKhau, user.MatKhau);
      if (!isMatch) {
        return res
          .status(401)
          .json({ error: "Sai tên đăng nhập hoặc mật khẩu!" });
      }
      const token = jwt.sign(
        { id: user.MaTaiKhoan, username: user.TenDangNhap, quyen: user.Quyen },
        SECRET,
        { expiresIn: "24h" },
      );
      await ghiLog(
        user.TenDangNhap,
        "Đăng nhập",
        `Đăng nhập hệ thống thành công`,
      );
      return res.status(200).json({
        message: "Đăng nhập thành công!",
        token: token,
        thongTinUser: {
          id: user.MaTaiKhoan,
          ten: user.TenDangNhap,
          quyen: user.Quyen,
        },
      });
    } catch (error) {
      console.error("Lỗi Đăng nhập:", error);
      return res.status(500).json({ error: "Lỗi Server!" });
    }
  },
  doiMatKhau: async (req, res) => {
    try {
      const { matKhauCu, matKhauMoi } = req.body;
      const maTaiKhoan = req.user?.id;
      if (!matKhauCu || !matKhauMoi) {
        return res
          .status(400)
          .json({ error: "Vui lòng nhập đầy đủ mật khẩu cũ và mới!" });
      }
      if (matKhauMoi.length < 4) {
        return res
          .status(400)
          .json({ error: "Mật khẩu mới phải có ít nhất 4 ký tự!" });
      }
      const user = await authModel.timTaiKhoanTheoId(maTaiKhoan);
      if (!user)
        return res.status(404).json({ error: "Không tìm thấy tài khoản!" });
      const isMatch = await authModel.soSanhMatKhau(matKhauCu, user.MatKhau);
      if (!isMatch) {
        return res.status(400).json({ error: "Mật khẩu cũ không chính xác!" });
      }
      await authModel.doiMatKhau(maTaiKhoan, matKhauMoi);
      await ghiLog(
        user.TenDangNhap,
        "Đổi mật khẩu",
        `Đổi mật khẩu tài khoản thành công`,
      );
      return res.status(200).json({ message: "Đổi mật khẩu thành công!" });
    } catch (error) {
      console.error("Lỗi Đổi mật khẩu:", error);
      return res.status(500).json({ error: "Lỗi Server!" });
    }
  },
};
module.exports = authController;
