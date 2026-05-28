const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixData() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'QuanLyDaiLy',
    charset: 'utf8mb4'
  });

  console.log('Connected to MySQL');

  // Disable FK checks
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');

  // Truncate all tables
  const tables = [
    'CT_PHIEUXUATHANG','CT_PHIEUNHAPHANG','PHIEUTHUTIEN',
    'PHIEUXUATHANG','PHIEUNHAPHANG','CT_BCDT','BCCN','BCDT',
    'DAILY','MATHANG','DVT','LOAIDAILY','QUAN'
  ];
  for (const t of tables) {
    await conn.query(`TRUNCATE TABLE ${t}`);
  }
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');

  // Insert data with proper UTF-8
  await conn.query(`INSERT INTO QUAN (MaQuan, TenQuan) VALUES (1,'Qu\u1eadn 1'),(2,'Qu\u1eadn 2'),(3,'Qu\u1eadn 3'),(4,'Qu\u1eadn T\u00e2n B\u00ecnh')`);
  console.log('OK: QUAN');

  await conn.query(`INSERT INTO LOAIDAILY (MaLoaiDaily, LoaiDaily, MoTa, NoToiDa) VALUES (1,'Lo\u1ea1i 1','\u0110\u1ea1i l\u00fd c\u1ea5p 1',20000000),(2,'Lo\u1ea1i 2','\u0110\u1ea1i l\u00fd c\u1ea5p 2',10000000)`);
  console.log('OK: LOAIDAILY');

  await conn.query(`INSERT INTO DVT (MaDVT, TenDVT) VALUES (1,'C\u00e1i'),(2,'H\u1ed9p'),(3,'Th\u00f9ng'),(4,'Kg')`);
  console.log('OK: DVT');

  await conn.query(`INSERT INTO MATHANG (MaMatHang, TenMatHang, MaDVT, SoLuongHang, DonGiaXuat) VALUES (1,'Kem ch\u1ed1ng n\u1eafng',1,100,250000),(2,'S\u1eefa r\u1eeda m\u1eb7t',1,200,180000),(3,'N\u01b0\u1edbc hoa h\u1ed3ng',2,150,320000)`);
  console.log('OK: MATHANG');

  await conn.query(`INSERT INTO DAILY (MaDaiLy, TenDaiLy, LoaiDaily, DienThoai, DiaChi, MaQuan, NgayTiepNhan, Email, TienNo) VALUES 
    (1,'\u0110\u1ea1i l\u00fd A',1,'0901234567','123 Nguy\u1ec5n Th\u1ecb Minh Khai, Qu\u1eadn 1',1,'2024-01-15','dailyA@example.com',1500000),
    (2,'\u0110\u1ea1i l\u00fd B',2,'0902345678','456 L\u00ea L\u1ee3i, Qu\u1eadn 3',3,'2024-02-20','dailyB@example.com',500000),
    (3,'\u0110\u1ea1i l\u00fd C',1,'0903456789','789 Tr\u1ea7n H\u01b0ng \u0110\u1ea1o, Qu\u1eadn 5',4,'2024-03-10','dailyC@example.com',0),
    (4,'\u0110\u1ea1i l\u00fd D',2,'0904567890','111 Hai B\u00e0 Tr\u01b0ng, Qu\u1eadn 1',1,'2024-04-05','dailyD@example.com',2000000)`);
  console.log('OK: DAILY');

  // Verify
  const [rows] = await conn.query('SELECT MaDaiLy, TenDaiLy, TienNo FROM DAILY');
  console.log('\nVerify DAILY:');
  rows.forEach(r => console.log(`  ${r.MaDaiLy}: ${r.TenDaiLy} - No: ${r.TienNo}`));

  const [quanRows] = await conn.query('SELECT * FROM QUAN');
  console.log('\nVerify QUAN:');
  quanRows.forEach(r => console.log(`  ${r.MaQuan}: ${r.TenQuan}`));

  const [mhRows] = await conn.query('SELECT MaMatHang, TenMatHang FROM MATHANG');
  console.log('\nVerify MATHANG:');
  mhRows.forEach(r => console.log(`  ${r.MaMatHang}: ${r.TenMatHang}`));

  await conn.end();
  console.log('\nDone! All data fixed with UTF-8.');
}

fixData().catch(err => { console.error('Error:', err); process.exit(1); });
