const db = require('../config/db');

// Xử lý Lập Phiếu Nhập
const lapPhieuNhap = async (ngayLap, tongTien, chiTietNhap) => {
    const [phieu] = await db.query('INSERT INTO PHIEUNHAPHANG (NgayLapPhieu, TongTien) VALUES (?, ?)', [ngayLap, tongTien]);
    const soPhieuNhap = phieu.insertId;

    for (let item of chiTietNhap) {
        await db.query('INSERT INTO CT_PHIEUNHAPHANG (SoPhieuNhap, MaMatHang, SoLuongNhap, DonGiaNhap, ThanhTien) VALUES (?, ?, ?, ?, ?)', 
            [soPhieuNhap, item.MaMatHang, item.SoLuongNhap, item.DonGiaNhap, item.ThanhTien]);
        
        // Cập nhật tăng số lượng tồn kho
        await db.query('UPDATE MATHANG SET SoLuongHang = SoLuongHang + ? WHERE MaMatHang = ?', [item.SoLuongNhap, item.MaMatHang]);
    }
    return soPhieuNhap;
};

// Xử lý Lập Phiếu Xuất
const lapPhieuXuat = async (maDL, ngayXuat, tongTien, soTienTra, conLai, chiTietXuat) => {
    const [phieu] = await db.query('INSERT INTO PHIEUXUATHANG (MaDaiLy, NgayXuat, TongTien, SoTienTra, ConLai) VALUES (?, ?, ?, ?, ?)', 
        [maDL, ngayXuat, tongTien, soTienTra, conLai]);
    const maPhieuXuat = phieu.insertId;

    for (let item of chiTietXuat) {
        await db.query('INSERT INTO CT_PHIEUXUATHANG (MaPhieuXuat, MaMatHang, SoLuongXuat, DonGiaXuat, ThanhTien) VALUES (?, ?, ?, ?, ?)', 
            [maPhieuXuat, item.MaMatHang, item.SoLuongXuat, item.DonGiaXuat, item.ThanhTien]);
        
        // Cập nhật giảm số lượng tồn kho
        await db.query('UPDATE MATHANG SET SoLuongHang = SoLuongHang - ? WHERE MaMatHang = ?', [item.SoLuongXuat, item.MaMatHang]);
    }
    // Cập nhật tăng nợ cho đại lý
    await db.query('UPDATE DAILY SET TienNo = TienNo + ? WHERE MaDaiLy = ?', [conLai, maDL]);
    return maPhieuXuat;
};

// Xử lý Phiếu Thu Tiền
const lapPhieuThu = async (maDL, ngayThu, soTienThu, email, diaChi, dienThoai) => {
    const [phieu] = await db.query('INSERT INTO PHIEUTHUTIEN (MaDaiLy, NgayThuTien, SoTienThu, Email, DiaChi, DienThoai) VALUES (?, ?, ?, ?, ?, ?)', 
        [maDL, ngayThu, soTienThu, email, diaChi, dienThoai]);
    
    // Cập nhật giảm nợ cho đại lý
    await db.query('UPDATE DAILY SET TienNo = TienNo - ? WHERE MaDaiLy = ?', [soTienThu, maDL]);
    return phieu.insertId;
};

module.exports = { lapPhieuNhap, lapPhieuXuat, lapPhieuThu };