// File: src/models/danhMucModel.js — Model xử lý Danh Mục (Quận, Loại Đại Lý, ĐVT, Mặt Hàng)
const db = require('../config/db');

const danhMucModel = {
    // ==================== QUẬN ====================
    
    // Lấy danh sách tất cả Quận
    getAllQuan: async () => {
        const sql = 'SELECT MaQuan, TenQuan FROM QUAN ORDER BY MaQuan';
        const [rows] = await db.query(sql);
        return rows;
    },

    // Thêm Quận mới
    themQuan: async (tenQuan) => {
        const sql = 'INSERT INTO QUAN (TenQuan) VALUES (?)';
        const [result] = await db.query(sql, [tenQuan]);
        return result;
    },

    // Cập nhật Quận
    capNhatQuan: async (maQuan, tenQuan) => {
        const sql = 'UPDATE QUAN SET TenQuan = ? WHERE MaQuan = ?';
        const [result] = await db.query(sql, [tenQuan, maQuan]);
        return result;
    },

    // Xóa Quận
    xoaQuan: async (maQuan) => {
        const sql = 'DELETE FROM QUAN WHERE MaQuan = ?';
        const [result] = await db.query(sql, [maQuan]);
        return result;
    },

    // ==================== LOẠI ĐẠI LÝ ====================

    // Lấy danh sách tất cả Loại Đại Lý
    getAllLoaiDaiLy: async () => {
        const sql = 'SELECT MaLoaiDaily, LoaiDaily, MoTa, NoToiDa FROM LOAIDAILY ORDER BY MaLoaiDaily';
        const [rows] = await db.query(sql);
        return rows;
    },

    // Thêm Loại Đại Lý mới
    themLoaiDaiLy: async (loaiDaily, moTa, noToiDa) => {
        const sql = 'INSERT INTO LOAIDAILY (LoaiDaily, MoTa, NoToiDa) VALUES (?, ?, ?)';
        const [result] = await db.query(sql, [loaiDaily, moTa, noToiDa]);
        return result;
    },

    // Cập nhật Loại Đại Lý
    capNhatLoaiDaiLy: async (maLoaiDaily, loaiDaily, moTa, noToiDa) => {
        const sql = 'UPDATE LOAIDAILY SET LoaiDaily = ?, MoTa = ?, NoToiDa = ? WHERE MaLoaiDaily = ?';
        const [result] = await db.query(sql, [loaiDaily, moTa, noToiDa, maLoaiDaily]);
        return result;
    },

    // Xóa Loại Đại Lý
    xoaLoaiDaiLy: async (maLoaiDaily) => {
        const sql = 'DELETE FROM LOAIDAILY WHERE MaLoaiDaily = ?';
        const [result] = await db.query(sql, [maLoaiDaily]);
        return result;
    },

    // ==================== ĐƠN VỊ TÍNH ====================

    // Lấy danh sách tất cả ĐVT
    getAllDVT: async () => {
        const sql = 'SELECT MaDVT, TenDVT FROM DVT ORDER BY MaDVT';
        const [rows] = await db.query(sql);
        return rows;
    },

    // Thêm ĐVT mới
    themDVT: async (tenDVT) => {
        const sql = 'INSERT INTO DVT (TenDVT) VALUES (?)';
        const [result] = await db.query(sql, [tenDVT]);
        return result;
    },

    // Cập nhật ĐVT
    capNhatDVT: async (maDVT, tenDVT) => {
        const sql = 'UPDATE DVT SET TenDVT = ? WHERE MaDVT = ?';
        const [result] = await db.query(sql, [tenDVT, maDVT]);
        return result;
    },

    // Xóa ĐVT
    xoaDVT: async (maDVT) => {
        const sql = 'DELETE FROM DVT WHERE MaDVT = ?';
        const [result] = await db.query(sql, [maDVT]);
        return result;
    },

    // ==================== MẶT HÀNG ====================

    // Lấy danh sách tất cả Mặt Hàng (JOIN với DVT để lấy tên ĐVT)
    getAllMatHang: async () => {
        const sql = `
            SELECT m.MaMatHang, m.TenMatHang, m.MaDVT, m.SoLuongHang, m.DonGiaXuat,
                   d.TenDVT
            FROM MATHANG m
            LEFT JOIN DVT d ON m.MaDVT = d.MaDVT
            ORDER BY m.MaMatHang
        `;
        const [rows] = await db.query(sql);
        return rows;
    },

    // Thêm Mặt Hàng mới
    themMatHang: async (tenMatHang, maDVT) => {
        const sql = 'INSERT INTO MATHANG (TenMatHang, MaDVT, SoLuongHang, DonGiaXuat) VALUES (?, ?, 0, 0)';
        const [result] = await db.query(sql, [tenMatHang, maDVT]);
        return result;
    },

    // Cập nhật Mặt Hàng
    capNhatMatHang: async (maMatHang, tenMatHang, maDVT, donGiaXuat) => {
        const sql = 'UPDATE MATHANG SET TenMatHang = ?, MaDVT = ?, DonGiaXuat = ? WHERE MaMatHang = ?';
        const [result] = await db.query(sql, [tenMatHang, maDVT, donGiaXuat, maMatHang]);
        return result;
    },

    // Xóa Mặt Hàng
    xoaMatHang: async (maMatHang) => {
        const sql = 'DELETE FROM MATHANG WHERE MaMatHang = ?';
        const [result] = await db.query(sql, [maMatHang]);
        return result;
    }
};

module.exports = danhMucModel;
