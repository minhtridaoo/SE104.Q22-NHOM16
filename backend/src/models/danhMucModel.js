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

const themQuan = async (tenQuan) => {
    const [result] = await db.query('INSERT INTO QUAN (TenQuan) VALUES (?)', [tenQuan]);
    return result;
};

const themLoaiDaiLy = async (loaiDaily, moTa, noToiDa) => {
    const [result] = await db.query('INSERT INTO LOAIDAILY (LoaiDaily, MoTa, NoToiDa) VALUES (?, ?, ?)', [loaiDaily, moTa, noToiDa]);
    return result;
};

const themDVT = async (tenDVT) => {
    const [result] = await db.query('INSERT INTO DVT (TenDVT) VALUES (?)', [tenDVT]);
    return result;
};

const themMatHang = async (tenMatHang, maDVT) => {
    const [result] = await db.query('INSERT INTO MATHANG (TenMatHang, MaDVT, SoLuongHang) VALUES (?, ?, 0)', [tenMatHang, maDVT]);
    return result;
};

module.exports = {
    getTatCaQuan,
    getTatCaLoaiDaiLy,
    getTatCaDVT,
    getTatCaMatHang,
    themQuan,
    themLoaiDaiLy,
    themDVT,
    themMatHang
};