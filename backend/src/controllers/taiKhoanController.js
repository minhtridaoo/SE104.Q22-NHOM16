const taiKhoanModel = require("../models/taiKhoanModel");
const taiKhoanController = {
  getDanhSach: async (req, res) => {
    try {
      const data = await taiKhoanModel.layDanhSachTaiKhoan();
      res.status(200).json({ data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  },
  taoTaiKhoan: async (req, res) => {
    try {
      const { tenDangNhap, matKhau, quyen } = req.body;
      if (!tenDangNhap || !matKhau || !quyen) {
        return res.status(400).json({ error: "Thiếu thông tin" });
      }
      if (tenDangNhap.length < 4 || matKhau.length < 4) {
        return res.status(400).json({ error: "Tên đăng nhập và mật khẩu phải có từ 4 ký tự trở lên" });
      }
      if (quyen !== "ADMIN" && quyen !== "USER") {
        return res.status(400).json({ error: "Quyền không hợp lệ" });
      }
      await taiKhoanModel.taoTaiKhoan(tenDangNhap, matKhau, quyen);
      res.status(201).json({ message: "Tạo tài khoản thành công" });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: "Tên đăng nhập đã tồn tại trong hệ thống, vui lòng chọn tên khác!" });
      }
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  },
  xoaTaiKhoan: async (req, res) => {
    try {
      const maTaiKhoan = req.params.id;
      const quyen = await taiKhoanModel.layQuyenTaiKhoan(maTaiKhoan);
      if (!quyen) {
        return res.status(404).json({ error: "Không tìm thấy tài khoản" });
      }
      if (quyen === "BOSS") {
        return res.status(403).json({ error: "Không thể xóa tài khoản BOSS" });
      }
      if (quyen === "ADMIN" && req.user.quyen !== "BOSS") {
        return res.status(403).json({ error: "Chỉ BOSS mới có quyền xóa ADMIN" });
      }
      await taiKhoanModel.xoaTaiKhoan(maTaiKhoan);
      res.status(200).json({ message: "Xóa tài khoản thành công" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  }
};
module.exports = taiKhoanController;
