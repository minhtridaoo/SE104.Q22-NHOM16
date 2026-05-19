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

// Test kết nối khi khởi động
pool.getConnection()
    .then(conn => {
        console.log('✅ Kết nối MySQL thành công! Database:', process.env.DB_NAME || 'QuanLyDaiLy');
        conn.release();
    })
    .catch(err => {
        console.error('❌ Lỗi kết nối MySQL:', err.message);
    });

module.exports = pool;
