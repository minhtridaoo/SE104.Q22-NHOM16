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

module.exports = {
    getTatCaQuan, 
    getTatCaLoaiDaiLy, 
    getTatCaDVT
};