// File: src/helpers/logger.js — Helper ghi nhật ký hoạt động vào DB
const db = require('../config/db');

const ghiLog = async (username, hanhDong, chiTiet = '') => {
    try {
        const user = username || 'Hệ thống';
        await db.query(
            'INSERT INTO NHATKY (TenDangNhap, HanhDong, ChiTiet) VALUES (?, ?, ?)',
            [user, hanhDong, typeof chiTiet === 'object' ? JSON.stringify(chiTiet) : String(chiTiet)]
        );
    } catch (err) {
        console.error('❌ Lỗi ghi nhật ký hoạt động:', err.message);
    }
};

module.exports = { ghiLog };
