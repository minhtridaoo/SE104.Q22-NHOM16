const db = require('../config/db');

const getThamSo = async () => {
    const [rows] = await db.query('SELECT * FROM THAMSO');
    return rows;
};

const capNhatThamSo = async (tenThamSo, giaTriMoi) => {
    const [result] = await db.query('UPDATE THAMSO SET GiaTri = ? WHERE TenThamSo = ?', [giaTriMoi, tenThamSo]);
    return result;
};

module.exports = { getThamSo, capNhatThamSo };