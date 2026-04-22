const db = require('../config/db');

// --- PHIẾU XUẤT HÀNG ---
const lapPhieuXuat = async (data) => {
    const { MaDL, NgayLap, TongTien, SoTienTra, ConLai } = data;
    
    // 1. Tạo phiếu xuất
    const sqlXuat = `INSERT INTO PHIEUXUATHANG (MaDL, NgayLap, TongTien, SoTienTra, ConLai) VALUES (?, ?, ?, ?, ?)`;
    const [result] = await db.query(sqlXuat, [MaDL, NgayLap, TongTien, SoTienTra, ConLai]);

    // 2. Cập nhật tăng tiền nợ cho Đại lý (Cộng thêm phần Còn Lại)
    const sqlUpdateNo = `UPDATE DAILY SET TienNo = TienNo + ? WHERE MaDL = ?`;
    await db.query(sqlUpdateNo, [ConLai, MaDL]);

    return result;
};

// --- PHIẾU THU TIỀN ---
const lapPhieuThu = async (data) => {
    const { MaDaily, DiaChi, DienThoai, Email, NgayThuTien, SoTienThu } = data;
    
    // 1. Tạo phiếu thu
    const sqlThu = `INSERT INTO PHIEUTHUTIEN (MaDaily, DiaChi, DienThoai, Email, NgayThuTien, SoTienThu) 
                    VALUES (?, ?, ?, ?, ?, ?)`;
    const [result] = await db.query(sqlThu, [MaDaily, DiaChi, DienThoai, Email, NgayThuTien, SoTienThu]);

    // 2. Cập nhật giảm tiền nợ cho Đại lý
    const sqlUpdateNo = `UPDATE DAILY SET TienNo = TienNo - ? WHERE MaDL = ?`;
    await db.query(sqlUpdateNo, [SoTienThu, MaDaily]);

    return result;
};

module.exports = { lapPhieuXuat, lapPhieuThu };