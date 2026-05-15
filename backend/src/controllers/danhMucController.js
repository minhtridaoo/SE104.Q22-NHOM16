// File: src/controllers/danhMucController.js
const danhMucModel = require('../models/danhMucModel');

const danhMucController = {
    // ---- QUẢN LÝ QUẬN ----
    getQuan: async (req, res) => {
        try {
            const danhSach = await danhMucModel.layDanhSachQuan();
            return res.status(200).json(danhSach);
        } catch (error) {
            return res.status(500).json({ error: "Lỗi lấy danh sách Quận!" });
        }
    },

    postQuan: async (req, res) => {
        try {
            const { tenQuan } = req.body;
            if (!tenQuan) return res.status(400).json({ error: "Tên quận không được để trống!" });

            await danhMucModel.themQuan(tenQuan);
            return res.status(200).json({ message: "Thêm Quận thành công!" });
        } catch (error) {
            return res.status(500).json({ error: "Lỗi thêm Quận!" });
        }
    },

    // ---- QUẢN LÝ LOẠI ĐẠI LÝ ----
    getLoaiDaiLy: async (req, res) => {
        try {
            const danhSach = await danhMucModel.layDanhSachLoaiDaiLy();
            return res.status(200).json(danhSach);
        } catch (error) {
            return res.status(500).json({ error: "Lỗi lấy danh sách Loại Đại Lý!" });
        }
    },

    postLoaiDaiLy: async (req, res) => {
        try {
            const { loaiDaily, moTa, noToiDa } = req.body;
            if (!loaiDaily || !noToiDa) {
                return res.status(400).json({ error: "Thiếu Tên Loại hoặc Nợ Tối Đa!" });
            }

            await danhMucModel.themLoaiDaiLy(loaiDaily, moTa, noToiDa);
            return res.status(200).json({ message: "Thêm Loại Đại Lý thành công!" });
        } catch (error) {
            return res.status(500).json({ error: "Lỗi thêm Loại Đại Lý!" });
        }
    },
    // ---- QUẢN LÝ ĐƠN VỊ TÍNH ----
    getDVT: async (req, res) => {
        try {
            const danhSach = await danhMucModel.layDanhSachDVT();
            return res.status(200).json(danhSach);
        } catch (error) {
            return res.status(500).json({ error: "Lỗi lấy danh sách ĐVT!" });
        }
    },

    postDVT: async (req, res) => {
        try {
            const { tenDVT } = req.body;
            if (!tenDVT) return res.status(400).json({ error: "Tên ĐVT không được để trống!" });

            await danhMucModel.themDVT(tenDVT);
            return res.status(200).json({ message: "Thêm Đơn Vị Tính thành công!" });
        } catch (error) {
            console.error("Lỗi thật sự từ MySQL:", error);
            return res.status(500).json({ error: "Lỗi thêm ĐVT!" });
        }
    },

    // ---- QUẢN LÝ MẶT HÀNG ----
    getMatHang: async (req, res) => {
        try {
            const danhSach = await danhMucModel.layDanhSachMatHang();
            return res.status(200).json(danhSach);
        } catch (error) {
            return res.status(500).json({ error: "Lỗi lấy danh sách Mặt Hàng!" });
        }
    },

    postMatHang: async (req, res) => {
        try {
            const { tenMatHang, maDVT } = req.body;
            if (!tenMatHang || !maDVT) {
                return res.status(400).json({ error: "Thiếu Tên mặt hàng hoặc Đơn vị tính!" });
            }

            await danhMucModel.themMatHang(tenMatHang, maDVT);
            return res.status(200).json({ message: "Thêm Mặt Hàng thành công!" });
        } catch (error) {
            return res.status(500).json({ error: "Lỗi thêm Mặt Hàng!" });
        }
    }
};

module.exports = danhMucController;