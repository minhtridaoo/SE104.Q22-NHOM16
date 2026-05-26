// File: src/config/db.js — Kết nối MySQL bằng Pool (connection pooling)
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'QuanLyDaiLy',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test kết nối & Chạy migrations tự động khi khởi động
pool.getConnection()
    .then(async (conn) => {
        console.log('✅ Kết nối MySQL thành công! Database:', process.env.DB_NAME || 'QuanLyDaiLy');
        
        // Chạy migrations tạo bảng NHATKY
        try {
            await conn.query(`
                CREATE TABLE IF NOT EXISTS NHATKY (
                    MaLog INT AUTO_INCREMENT PRIMARY KEY,
                    TenDangNhap VARCHAR(50) NOT NULL,
                    HanhDong VARCHAR(255) NOT NULL,
                    ChiTiet TEXT,
                    ThoiGian TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);
            console.log('✅ Auto-migrations hoàn tất (Bảng NHATKY đã sẵn sàng).');
        } catch (err) {
            console.error('❌ Lỗi chạy migrations:', err.message);
        } finally {
            conn.release();
        }
    })
    .catch(err => {
        console.error('❌ Lỗi kết nối MySQL:', err.message);
    });

module.exports = pool;
