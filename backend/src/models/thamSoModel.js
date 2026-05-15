const db = require('../config/db');

const thamSoModel = {
    // Lấy tất cả các tham số (quy định)
    layDanhSachThamSo: async () => {
        const sql = 'SELECT * FROM THAMSO';
        const [rows] = await db.query(sql);
        return rows;
    },

    // Cập nhật giá trị của một tham số
    capNhatThamSo: async (tenThamSo, giaTri) => {
        const sql = 'UPDATE THAMSO SET GiaTri = ? WHERE TenThamSo = ?';
        const [result] = await db.query(sql, [giaTri, tenThamSo]);
        return result;
    }
};

module.exports = thamSoModel;