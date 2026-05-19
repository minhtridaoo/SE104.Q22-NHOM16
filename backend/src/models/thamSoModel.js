// File: src/models/thamSoModel.js — Model xử lý Tham Số (Quy định)
const db = require('../config/db');

const thamSoModel = {
    // 1. Lấy tất cả tham số quy định
    getAllThamSo: async () => {
        const sql = 'SELECT TenThamSo, GiaTri FROM THAMSO ORDER BY TenThamSo';
        const [rows] = await db.query(sql);
        return rows;
    },

    // 2. Lấy giá trị của một tham số cụ thể (dùng cho daiLyController kiểm tra QĐ1)
    getGiaTriThamSo: async (tenThamSo) => {
        const sql = 'SELECT GiaTri FROM THAMSO WHERE TenThamSo = ?';
        const [rows] = await db.query(sql, [tenThamSo]);
        return rows.length > 0 ? rows[0].GiaTri : null;
    },

    // 3. Cập nhật giá trị một tham số
    updateThamSo: async (tenThamSo, giaTri) => {
        const sql = 'UPDATE THAMSO SET GiaTri = ? WHERE TenThamSo = ?';
        const [result] = await db.query(sql, [giaTri, tenThamSo]);
        return result;
    },

    // 4. Thêm tham số mới (nếu chưa tồn tại)
    themThamSo: async (tenThamSo, giaTri) => {
        const sql = 'INSERT INTO THAMSO (TenThamSo, GiaTri) VALUES (?, ?) ON DUPLICATE KEY UPDATE GiaTri = ?';
        const [result] = await db.query(sql, [tenThamSo, giaTri, giaTri]);
        return result;
    }
};

module.exports = thamSoModel;
