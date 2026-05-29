require('dotenv').config({ path: './backend/.env' });
const db = require('./backend/src/config/db');

async function test() {
    const [rows] = await db.query(`
        SELECT ct.MaMatHang, m.TenMatHang, ct.DonGiaNhap, m.DonGiaXuat
        FROM CT_PHIEUNHAPHANG ct 
        JOIN MATHANG m ON ct.MaMatHang = m.MaMatHang
    `);
    console.log("Phiếu nhập info:", rows);
    const [thamso] = await db.query(`SELECT * FROM THAMSO`);
    console.log("Tham số:", thamso);
    process.exit(0);
}
test();
