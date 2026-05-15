// File: src/models/danhMucModel.js
const db = require('../config/db');

const danhMucModel = {
    // ---- PHẦN DÀNH CHO QUẬN ----
    layDanhSachQuan: async () => {
        const sql = 'SELECT * FROM QUAN';
        const [rows] = await db.query(sql);
        return rows;
    },

    themQuan: async (tenQuan) => {
        const sql = 'INSERT INTO QUAN (TenQuan) VALUES (?)';
        const [result] = await db.query(sql, [tenQuan]);
        return result;
    },

    // ---- PHẦN DÀNH CHO LOẠI ĐẠI LÝ ----
    layDanhSachLoaiDaiLy: async () => {
        const sql = 'SELECT * FROM LOAIDAILY';
        const [rows] = await db.query(sql);
        return rows;
    },

    themLoaiDaiLy: async (loaiDaily, moTa, noToiDa) => {
        const sql = 'INSERT INTO LOAIDAILY (LoaiDaily, MoTa, NoToiDa) VALUES (?, ?, ?)';
        const [result] = await db.query(sql, [loaiDaily, moTa, noToiDa]);
        return result;
    },
    // ---- PHẦN DÀNH CHO ĐƠN VỊ TÍNH (DVT) ----
    layDanhSachDVT: async () => {
        const sql = 'SELECT * FROM DVT';
        const [rows] = await db.query(sql);
        return rows;
    },

    themDVT: async (tenDVT) => {
        const sql = 'INSERT INTO DVT (TenDVT) VALUES (?)';
        const [result] = await db.query(sql, [tenDVT]);
        return result;
    },

    // ---- PHẦN DÀNH CHO MẶT HÀNG ----
    layDanhSachMatHang: async () => {
        // JOIN để lấy được Tên DVT thay vì chỉ lấy mã số
        const sql = `
            SELECT m.*, d.TenDVT 
            FROM MATHANG m
            LEFT JOIN DVT d ON m.MaDVT = d.MaDVT
        `;
        const [rows] = await db.query(sql);
        return rows;
    },

    themMatHang: async (tenMatHang, maDVT) => {
        // Tồn kho, giá nhập, giá xuất mặc định là 0 (khi nào nhập kho mới có giá trị)
        const sql = 'INSERT INTO MATHANG (TenMatHang, MaDVT, SoLuongTon, DonGiaNhap, DonGiaXuat) VALUES (?, ?, 0, 0, 0)';
        const [result] = await db.query(sql, [tenMatHang, maDVT]);
        return result;
    }
};

module.exports = danhMucModel;