const mysql = require('mysql2/promise');

async function test() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'Tien1906@',
        database: 'QuanLyDaiLy'
    });

    const [rows] = await connection.query(`
        SELECT ct.MaMatHang, m.TenMatHang, ct.DonGiaNhap, m.DonGiaXuat
        FROM CT_PHIEUNHAPHANG ct 
        JOIN MATHANG m ON ct.MaMatHang = m.MaMatHang
    `);
    console.log("Phiếu nhập info:", rows);
    const [thamso] = await connection.query(`SELECT * FROM THAMSO`);
    console.log("Tham số:", thamso);
    process.exit(0);
}
test().catch(console.error);
