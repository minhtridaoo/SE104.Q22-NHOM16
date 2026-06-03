const danhMucModel = require("../models/danhMucModel");
const { ghiLog } = require("../helpers/logger");
const danhMucController = {
  getQuan: async (req, res) => {
    try {
      const data = await danhMucModel.getAllQuan();
      return res.status(200).json(data);
    } catch (error) {
      console.error("Lỗi lấy DS Quận:", error);
      return res.status(500).json({ error: "Lỗi lấy danh sách quận!" });
    }
  },
  themQuan: async (req, res) => {
    try {
      const { tenQuan } = req.body;
      if (!tenQuan || tenQuan.trim() === "") {
        return res.status(400).json({ error: "Tên quận không được để trống!" });
      }
      const result = await danhMucModel.themQuan(tenQuan.trim());
      await ghiLog(
        req.user?.username,
        "Thêm quận",
        `Thêm quận mới: ${tenQuan.trim()} (Mã: ${result.insertId})`,
      );
      return res.status(200).json({
        message: "Thêm quận thành công!",
        id: result.insertId,
      });
    } catch (error) {
      console.error("Lỗi thêm Quận:", error);
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ error: "Tên quận đã tồn tại trong hệ thống, vui lòng chọn tên khác!" });
      }
      return res.status(500).json({ error: "Lỗi Server khi thêm quận!" });
    }
  },
  capNhatQuan: async (req, res) => {
    try {
      const { id } = req.params;
      const { tenQuan } = req.body;
      if (!tenQuan || tenQuan.trim() === "") {
        return res.status(400).json({ error: "Tên quận không được để trống!" });
      }
      await danhMucModel.capNhatQuan(id, tenQuan.trim());
      await ghiLog(
        req.user?.username,
        "Cập nhật quận",
        `Cập nhật tên quận: ${tenQuan.trim()} (Mã: ${id})`,
      );
      return res.status(200).json({ message: "Cập nhật quận thành công!" });
    } catch (error) {
      console.error("Lỗi cập nhật Quận:", error);
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ error: "Tên quận đã tồn tại trong hệ thống, vui lòng chọn tên khác!" });
      }
      return res.status(500).json({ error: "Lỗi Server khi cập nhật quận!" });
    }
  },
  xoaQuan: async (req, res) => {
    try {
      const { id } = req.params;
      await danhMucModel.xoaQuan(id);
      await ghiLog(req.user?.username, "Xóa quận", `Xóa quận (Mã: ${id})`);
      return res.status(200).json({ message: "Xóa quận thành công!" });
    } catch (error) {
      console.error("Lỗi xóa Quận:", error);
      if (error.code === "ER_ROW_IS_REFERENCED_2") {
        return res
          .status(400)
          .json({ error: "Không thể xóa! Quận này đang có đại lý." });
      }
      return res.status(500).json({ error: "Lỗi Server khi xóa quận!" });
    }
  },
  getLoaiDaiLy: async (req, res) => {
    try {
      const data = await danhMucModel.getAllLoaiDaiLy();
      return res.status(200).json(data);
    } catch (error) {
      console.error("Lỗi lấy DS Loại Đại Lý:", error);
      return res.status(500).json({ error: "Lỗi lấy danh sách loại đại lý!" });
    }
  },
  themLoaiDaiLy: async (req, res) => {
    try {
      const { loaiDaily, moTa, noToiDa } = req.body;
      if (!loaiDaily || loaiDaily.trim() === "") {
        return res
          .status(400)
          .json({ error: "Tên loại đại lý không được để trống!" });
      }
      if (noToiDa === undefined || noToiDa === null || Number(noToiDa) < 0) {
        return res
          .status(400)
          .json({ error: "Nợ tối đa phải là số không âm!" });
      }
      const result = await danhMucModel.themLoaiDaiLy(
        loaiDaily.trim(),
        moTa || "",
        Number(noToiDa),
      );
      await ghiLog(
        req.user?.username,
        "Thêm loại đại lý",
        `Thêm loại đại lý mới: ${loaiDaily.trim()} (Nợ tối đa: ${noToiDa} ₫)`,
      );
      return res.status(200).json({
        message: "Thêm loại đại lý thành công!",
        id: result.insertId,
      });
    } catch (error) {
      console.error("Lỗi thêm Loại Đại Lý:", error);
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ error: "Tên loại đại lý đã tồn tại trong hệ thống, vui lòng chọn tên khác!" });
      }
      return res
        .status(500)
        .json({ error: "Lỗi Server khi thêm loại đại lý!" });
    }
  },
  capNhatLoaiDaiLy: async (req, res) => {
    try {
      const { id } = req.params;
      const { loaiDaily, moTa, noToiDa } = req.body;
      if (!loaiDaily || loaiDaily.trim() === "") {
        return res
          .status(400)
          .json({ error: "Tên loại đại lý không được để trống!" });
      }
      await danhMucModel.capNhatLoaiDaiLy(
        id,
        loaiDaily.trim(),
        moTa || "",
        Number(noToiDa),
      );
      await ghiLog(
        req.user?.username,
        "Cập nhật loại đại lý",
        `Cập nhật loại đại lý: ${loaiDaily.trim()} (Mã: ${id}, Nợ tối đa: ${noToiDa} ₫)`,
      );
      return res
        .status(200)
        .json({ message: "Cập nhật loại đại lý thành công!" });
    } catch (error) {
      console.error("Lỗi cập nhật Loại Đại Lý:", error);
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ error: "Tên loại đại lý đã tồn tại trong hệ thống, vui lòng chọn tên khác!" });
      }
      return res
        .status(500)
        .json({ error: "Lỗi Server khi cập nhật loại đại lý!" });
    }
  },
  xoaLoaiDaiLy: async (req, res) => {
    try {
      const { id } = req.params;
      await danhMucModel.xoaLoaiDaiLy(id);
      await ghiLog(
        req.user?.username,
        "Xóa loại đại lý",
        `Xóa loại đại lý (Mã: ${id})`,
      );
      return res.status(200).json({ message: "Xóa loại đại lý thành công!" });
    } catch (error) {
      console.error("Lỗi xóa Loại Đại Lý:", error);
      if (error.code === "ER_ROW_IS_REFERENCED_2") {
        return res
          .status(400)
          .json({ error: "Không thể xóa! Loại đại lý này đang được sử dụng." });
      }
      return res.status(500).json({ error: "Lỗi Server khi xóa loại đại lý!" });
    }
  },
  getDVT: async (req, res) => {
    try {
      const data = await danhMucModel.getAllDVT();
      return res.status(200).json(data);
    } catch (error) {
      console.error("Lỗi lấy DS ĐVT:", error);
      return res.status(500).json({ error: "Lỗi lấy danh sách đơn vị tính!" });
    }
  },
  themDVT: async (req, res) => {
    try {
      const { tenDVT } = req.body;
      if (!tenDVT || tenDVT.trim() === "") {
        return res
          .status(400)
          .json({ error: "Tên đơn vị tính không được để trống!" });
      }
      const result = await danhMucModel.themDVT(tenDVT.trim());
      await ghiLog(
        req.user?.username,
        "Thêm ĐVT",
        `Thêm đơn vị tính mới: ${tenDVT.trim()} (Mã: ${result.insertId})`,
      );
      return res.status(200).json({
        message: "Thêm đơn vị tính thành công!",
        id: result.insertId,
      });
    } catch (error) {
      console.error("Lỗi thêm ĐVT:", error);
      return res
        .status(500)
        .json({ error: "Lỗi Server khi thêm đơn vị tính!" });
    }
  },
  capNhatDVT: async (req, res) => {
    try {
      const { id } = req.params;
      const { tenDVT } = req.body;
      if (!tenDVT || tenDVT.trim() === "") {
        return res
          .status(400)
          .json({ error: "Tên đơn vị tính không được để trống!" });
      }
      await danhMucModel.capNhatDVT(id, tenDVT.trim());
      await ghiLog(
        req.user?.username,
        "Cập nhật ĐVT",
        `Cập nhật đơn vị tính: ${tenDVT.trim()} (Mã: ${id})`,
      );
      return res
        .status(200)
        .json({ message: "Cập nhật đơn vị tính thành công!" });
    } catch (error) {
      console.error("Lỗi cập nhật ĐVT:", error);
      return res
        .status(500)
        .json({ error: "Lỗi Server khi cập nhật đơn vị tính!" });
    }
  },
  xoaDVT: async (req, res) => {
    try {
      const { id } = req.params;
      await danhMucModel.xoaDVT(id);
      await ghiLog(
        req.user?.username,
        "Xóa ĐVT",
        `Xóa đơn vị tính (Mã: ${id})`,
      );
      return res.status(200).json({ message: "Xóa đơn vị tính thành công!" });
    } catch (error) {
      console.error("Lỗi xóa ĐVT:", error);
      if (error.code === "ER_ROW_IS_REFERENCED_2") {
        return res
          .status(400)
          .json({
            error: "Không thể xóa! ĐVT này đang được mặt hàng sử dụng.",
          });
      }
      return res.status(500).json({ error: "Lỗi Server khi xóa đơn vị tính!" });
    }
  },
  getMatHang: async (req, res) => {
    try {
      const data = await danhMucModel.getAllMatHang();
      return res.status(200).json(data);
    } catch (error) {
      console.error("Lỗi lấy DS Mặt Hàng:", error);
      return res.status(500).json({ error: "Lỗi lấy danh sách mặt hàng!" });
    }
  },
  themMatHang: async (req, res) => {
    try {
      const { tenMatHang, maDVT } = req.body;
      if (!tenMatHang || tenMatHang.trim() === "") {
        return res
          .status(400)
          .json({ error: "Tên mặt hàng không được để trống!" });
      }
      if (!maDVT) {
        return res.status(400).json({ error: "Chưa chọn đơn vị tính!" });
      }
      const result = await danhMucModel.themMatHang(tenMatHang.trim(), maDVT);
      await ghiLog(
        req.user?.username,
        "Thêm mặt hàng",
        `Thêm mặt hàng mới: ${tenMatHang.trim()} (Mã: ${result.insertId})`,
      );
      return res.status(200).json({
        message: "Thêm mặt hàng thành công!",
        id: result.insertId,
      });
    } catch (error) {
      console.error("Lỗi thêm Mặt Hàng:", error);
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ error: "Tên mặt hàng đã tồn tại trong hệ thống, vui lòng chọn tên khác!" });
      }
      return res.status(500).json({ error: "Lỗi Server khi thêm mặt hàng!" });
    }
  },
  capNhatMatHang: async (req, res) => {
    try {
      const { id } = req.params;
      const { tenMatHang, maDVT, donGiaXuat } = req.body;
      if (!tenMatHang || tenMatHang.trim() === "") {
        return res
          .status(400)
          .json({ error: "Tên mặt hàng không được để trống!" });
      }
      await danhMucModel.capNhatMatHang(
        id,
        tenMatHang.trim(),
        maDVT,
        donGiaXuat || 0,
      );
      await ghiLog(
        req.user?.username,
        "Cập nhật mặt hàng",
        `Cập nhật mặt hàng: ${tenMatHang.trim()} (Mã: ${id})`,
      );
      return res.status(200).json({ message: "Cập nhật mặt hàng thành công!" });
    } catch (error) {
      console.error("Lỗi cập nhật Mặt Hàng:", error);
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ error: "Tên mặt hàng đã tồn tại trong hệ thống, vui lòng chọn tên khác!" });
      }
      return res
        .status(500)
        .json({ error: "Lỗi Server khi cập nhật mặt hàng!" });
    }
  },
  xoaMatHang: async (req, res) => {
    try {
      const { id } = req.params;
      await danhMucModel.xoaMatHang(id);
      await ghiLog(
        req.user?.username,
        "Xóa mặt hàng",
        `Xóa mặt hàng (Mã: ${id})`,
      );
      return res.status(200).json({ message: "Xóa mặt hàng thành công!" });
    } catch (error) {
      console.error("Lỗi xóa Mặt Hàng:", error);
      if (error.code === "ER_ROW_IS_REFERENCED_2") {
        return res
          .status(400)
          .json({
            error: "Không thể xóa! Mặt hàng này đang có trong phiếu nhập/xuất.",
          });
      }
      return res.status(500).json({ error: "Lỗi Server khi xóa mặt hàng!" });
    }
  },
};
module.exports = danhMucController;
