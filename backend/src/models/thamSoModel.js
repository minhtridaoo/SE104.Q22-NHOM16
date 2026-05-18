const db = require('../config/db');

const getTatCaThamSo = async () => {
    const [rows] = await db.query('SELECT * FROM THAMSO');
    return rows;
};

const getGiaTriThamSo = async (tenThamSo) => {
    const [rows] = await db.query('SELECT GiaTri FROM THAMSO WHERE TenThamSo = ?', [tenThamSo]);
    return rows.length > 0 ? rows[0].GiaTri : null;
};

const capNhatThamSo = async (tenThamSo, giaTriMoi) => {
    const [result] = await db.query('UPDATE THAMSO SET GiaTri = ? WHERE TenThamSo = ?', [giaTriMoi, tenThamSo]);
    return result;
};

module.exports = { 
    getTatCaThamSo, 
    getGiaTriThamSo, 
    capNhatThamSo 
};