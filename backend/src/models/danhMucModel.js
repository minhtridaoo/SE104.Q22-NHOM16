const db = require('../config/db');

const getTatCaQuan = async () => {
    const [rows] = await db.query('SELECT * FROM QUAN');
    return rows;
};

const getTatCaLoaiDaiLy = async () => {
    const [rows] = await db.query('SELECT * FROM LOAIDAILY');
    return rows;
};

const getTatCaDVT = async () => {
    const [rows] = await db.query('SELECT * FROM DVT');
    return rows;
};

const getTatCaMatHang = async () => {
    const sql = `
        SELECT m.*, d.TenDVT 
        FROM MATHANG m 
        JOIN DVT d ON m.MaDVT = d.MaDVT
    `;
    const [rows] = await db.query(sql);
    return rows;
};

module.exports = {
    getTatCaQuan,
    getTatCaLoaiDaiLy,
    getTatCaDVT,
    getTatCaMatHang
};