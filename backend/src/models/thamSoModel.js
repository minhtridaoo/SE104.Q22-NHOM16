const db = require("../config/db");
const thamSoModel = {
  getAllThamSo: async () => {
    const sql = "SELECT TenThamSo, GiaTri FROM THAMSO ORDER BY TenThamSo";
    const [rows] = await db.query(sql);
    return rows;
  },
  getGiaTriThamSo: async (tenThamSo) => {
    const sql = "SELECT GiaTri FROM THAMSO WHERE TenThamSo = ?";
    const [rows] = await db.query(sql, [tenThamSo]);
    return rows.length > 0 ? rows[0].GiaTri : null;
  },
  updateThamSo: async (tenThamSo, giaTri) => {
    const sql = "UPDATE THAMSO SET GiaTri = ? WHERE TenThamSo = ?";
    const [result] = await db.query(sql, [giaTri, tenThamSo]);
    return result;
  },
  themThamSo: async (tenThamSo, giaTri) => {
    const sql =
      "INSERT INTO THAMSO (TenThamSo, GiaTri) VALUES (?, ?) ON DUPLICATE KEY UPDATE GiaTri = ?";
    const [result] = await db.query(sql, [tenThamSo, giaTri, giaTri]);
    return result;
  },
};
module.exports = thamSoModel;
