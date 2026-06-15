const daiLyModel = require("../models/daiLyModel");
const thamSoModel = require("../models/thamSoModel");
const db = require("../config/db");
const {
  isValidEmail,
  isValidPhone,
  isNotEmpty,
} = require("../helpers/validator");
const { ghiLog } = require("../helpers/logger");
const daiLyController = {
  tiepNhanDaiLy: async (req, res) => {
    try {
      const {
        loaiDaily,
        tenDaiLy,
        dienThoai,
        diaChi,
        ngayTiepNhan,
        maQuan,
        email,
      } = req.body;
      if (
        !isNotEmpty(tenDaiLy) ||
        !loaiDaily ||
        !maQuan ||
        !isNotEmpty(email)
      ) {
        return res
          .status(400)
          .json({
            error: "Thiếu thông tin bắt buộc (Tên, Loại, Quận, Email)!",
          });
      }
      if (!isValidEmail(email)) {
        return res
          .status(400)
          .json({ error: "Email không hợp lệ! Vui lòng kiểm tra lại." });
      }
      if (dienThoai) {
        if (!isValidPhone(dienThoai)) {
          return res
            .status(400)
            .json({
              error: "Số điện thoại không hợp lệ! (10-15 ký tự, chỉ chứa số)",
            });
        }
        const [phoneExists] = await db.query("SELECT 1 FROM DAILY WHERE DienThoai = ? AND TrangThai = 1", [dienThoai.trim()]);
        if (phoneExists.length > 0) {
          return res.status(400).json({ error: "Đã trùng số điện thoại đã tồn tại" });
        }
      }
      if (diaChi) {
        const [addressExists] = await db.query("SELECT 1 FROM DAILY WHERE DiaChi = ? AND MaQuan = ? AND TrangThai = 1", [diaChi.trim(), maQuan]);
        if (addressExists.length > 0) {
          return res.status(400).json({ error: "Địa chỉ này tại quận này đã có đại lý hoạt động" });
        }
      }
      const soDaiLyHienTai = await daiLyModel.demSoDaiLyTrongQuan(maQuan);
      const soDaiLyToiDa =
        (await thamSoModel.getGiaTriThamSo("SoDailyToiDa")) || 4;
      if (soDaiLyHienTai >= soDaiLyToiDa) {
        return res.status(400).json({
          error: `Vi phạm QĐ1: Quận này đã đạt mức tối đa ${soDaiLyToiDa} đại lý!`,
        });
      }
      const result = await daiLyModel.themDaiLy({
        LoaiDaily: loaiDaily,
        TenDaiLy: tenDaiLy.trim(),
        DienThoai: dienThoai || null,
        DiaChi: diaChi || null,
        NgayTiepNhan: ngayTiepNhan,
        MaQuan: maQuan,
        Email: email.trim().toLowerCase(),
      });
      await ghiLog(
        req.user?.username,
        "Tiếp nhận đại lý",
        `Tiếp nhận đại lý mới: ${tenDaiLy.trim()} (Mã: ${result.insertId})`,
      );
      return res.status(201).json({
        message: "Tuyệt vời! Đã tiếp nhận đại lý thành công!",
        idMoi: result.insertId,
      });
    } catch (error) {
      console.error("Lỗi Tiếp Nhận Đại Lý:", error);
      if (error.code === "ER_DUP_ENTRY") {
        return res
          .status(400)
          .json({
            error: "Lỗi: Email này đã được đăng ký cho một đại lý khác!",
          });
      }
      return res.status(500).json({ error: "Lỗi Server Backend!" });
    }
  },
  traCuuDaiLy: async (req, res) => {
    try {
      const danhSach = await daiLyModel.getDanhSachDaiLy();
      return res.status(200).json({
        message: "Lấy danh sách thành công!",
        soLuong: danhSach.length,
        data: danhSach,
      });
    } catch (error) {
      console.error("Lỗi Tra cứu Đại lý:", error);
      return res.status(500).json({ error: "Lỗi móc dữ liệu từ Database!" });
    }
  },
  chiTietDaiLy: async (req, res) => {
    try {
      const { id } = req.params;
      const daiLy = await daiLyModel.timDaiLyTheoId(id);
      if (!daiLy) {
        return res.status(404).json({ error: "Không tìm thấy đại lý này!" });
      }
      return res.status(200).json(daiLy);
    } catch (error) {
      console.error("Lỗi chi tiết Đại lý:", error);
      return res.status(500).json({ error: "Lỗi Server!" });
    }
  },
  capNhatDaiLy: async (req, res) => {
    try {
      const { id } = req.params;
      const { loaiDaily, tenDaiLy, dienThoai, diaChi, maQuan, email } =
        req.body;
      if (
        !isNotEmpty(tenDaiLy) ||
        !loaiDaily ||
        !maQuan ||
        !isNotEmpty(email)
      ) {
        return res.status(400).json({ error: "Thiếu thông tin bắt buộc!" });
      }
      if (!isValidEmail(email)) {
        return res.status(400).json({ error: "Email không hợp lệ!" });
      }
      if (dienThoai) {
        if (!isValidPhone(dienThoai)) {
          return res.status(400).json({ error: "Số điện thoại không hợp lệ!" });
        }
        const [phoneExists] = await db.query("SELECT 1 FROM DAILY WHERE DienThoai = ? AND MaDaiLy != ? AND TrangThai = 1", [dienThoai.trim(), id]);
        if (phoneExists.length > 0) {
          return res.status(400).json({ error: "Đã trùng số điện thoại đã tồn tại" });
        }
      }
      const existing = await daiLyModel.timDaiLyTheoId(id);
      if (!existing) {
        return res.status(404).json({ error: "Không tìm thấy đại lý này!" });
      }
      if (Number(maQuan) !== existing.MaQuan) {
        const soDaiLyHienTai = await daiLyModel.demSoDaiLyTrongQuan(maQuan);
        const soDaiLyToiDa =
          (await thamSoModel.getGiaTriThamSo("SoDailyToiDa")) || 4;
        if (soDaiLyHienTai >= soDaiLyToiDa) {
          return res.status(400).json({
            error: `Vi phạm QĐ1: Quận mới đã đạt mức tối đa ${soDaiLyToiDa} đại lý!`,
          });
        }
      }
      await daiLyModel.capNhatDaiLy(id, {
        LoaiDaily: loaiDaily,
        TenDaiLy: tenDaiLy.trim(),
        DienThoai: dienThoai || null,
        DiaChi: diaChi || null,
        MaQuan: maQuan,
        Email: email.trim().toLowerCase(),
      });
      await ghiLog(
        req.user?.username,
        "Cập nhật đại lý",
        `Cập nhật thông tin đại lý: ${tenDaiLy.trim()} (Mã: ${id})`,
      );
      return res.status(200).json({ message: "Cập nhật đại lý thành công!" });
    } catch (error) {
      console.error("Lỗi cập nhật Đại lý:", error);
      if (error.code === "ER_DUP_ENTRY") {
        return res
          .status(400)
          .json({ error: "Email đã được sử dụng bởi đại lý khác!" });
      }
      return res.status(500).json({ error: "Lỗi Server!" });
    }
  },
  xoaDaiLy: async (req, res) => {
    try {
      const { id } = req.params;
      const existing = await daiLyModel.timDaiLyTheoId(id);
      if (!existing) {
        return res.status(404).json({ error: "Không tìm thấy đại lý này!" });
      }
      await daiLyModel.xoaDaiLy(id);
      await ghiLog(
        req.user?.username,
        "Xóa đại lý",
        `Xóa đại lý (Mã: ${id}, Tên: ${existing.TenDaiLy})`,
      );
      return res.status(200).json({ message: "Xóa đại lý thành công!" });
    } catch (error) {
      console.error("Lỗi xóa Đại lý:", error);
      return res.status(500).json({ error: "Lỗi Server!" });
    }
  },
};
module.exports = daiLyController;
