-- 1. Khởi tạo Database
CREATE DATABASE IF NOT EXISTS QuanLyDaiLy;
USE QuanLyDaiLy;

-- 2. Bảng QUẬN
CREATE TABLE QUAN (
    MaQuan INT AUTO_INCREMENT PRIMARY KEY,
    TenQuan VARCHAR(50) NOT NULL
);

-- 3. Bảng ĐƠN VỊ TÍNH
CREATE TABLE DVT (
    MaDVT INT AUTO_INCREMENT PRIMARY KEY,
    TenDVT VARCHAR(50) NOT NULL
);

-- 4. Bảng LOẠI ĐẠI LÝ
CREATE TABLE LOAIDAILY (
    MaLoaiDaily INT AUTO_INCREMENT PRIMARY KEY,
    LoaiDaily VARCHAR(50) NOT NULL,
    MoTa VARCHAR(100) NOT NULL,
    NoToiDa DOUBLE NOT NULL
);

-- 5. Bảng THAM SỐ (Nơi lưu các quy định 1.1, 1.2, 4.2...)
CREATE TABLE THAMSO (
    TenThamSo VARCHAR(50) PRIMARY KEY,
    GiaTri DOUBLE NOT NULL
);

-- 6. Bảng ĐẠI LÝ (Trái tim của hệ thống)
CREATE TABLE DAILY (
    MaDaiLy INT AUTO_INCREMENT PRIMARY KEY,
    LoaiDaily INT,
    TenDaiLy VARCHAR(100) NOT NULL,
    DienThoai VARCHAR(15),
    DiaChi VARCHAR(200),
    NgayTiepNhan DATE,
    MaQuan INT,
    Email VARCHAR(255) NOT NULL UNIQUE,
    TienNo DOUBLE DEFAULT 0, -- KHÔNG ĐƯỢC XÓA: Dùng để check nợ và làm báo cáo
    FOREIGN KEY (LoaiDaily) REFERENCES LOAIDAILY(MaLoaiDaily),
    FOREIGN KEY (MaQuan) REFERENCES QUAN(MaQuan)
);

-- 7. Bảng MẶT HÀNG
CREATE TABLE MATHANG (
    MaMatHang INT AUTO_INCREMENT PRIMARY KEY,
    TenMatHang VARCHAR(100) NOT NULL,
    MaDVT INT,
    SoLuongHang INT DEFAULT 0,
    DonGiaXuat DOUBLE,
    FOREIGN KEY (MaDVT) REFERENCES DVT(MaDVT)
);

-- 8. Bảng PHIẾU NHẬP HÀNG
CREATE TABLE PHIEUNHAPHANG (
    SoPhieuNhap INT AUTO_INCREMENT PRIMARY KEY,
    NgayLapPhieu DATE,
    TongTien DOUBLE DEFAULT 0
);

-- 9. Bảng CHI TIẾT PHIẾU NHẬP HÀNG
CREATE TABLE CT_PHIEUNHAPHANG (
    SoPhieuNhap INT,
    MaMatHang INT,
    SoLuongNhap INT,
    DonGiaNhap DOUBLE,
    ThanhTien DOUBLE,
    PRIMARY KEY (SoPhieuNhap, MaMatHang),
    FOREIGN KEY (SoPhieuNhap) REFERENCES PHIEUNHAPHANG(SoPhieuNhap),
    FOREIGN KEY (MaMatHang) REFERENCES MATHANG(MaMatHang)
);

-- 10. Bảng PHIẾU XUẤT HÀNG
CREATE TABLE PHIEUXUATHANG (
    SoPhieuXuat INT AUTO_INCREMENT PRIMARY KEY,
    MaDL INT,
    NgayLap DATE,
    TongTien DOUBLE DEFAULT 0,
    SoTienTra DOUBLE DEFAULT 0,
    ConLai DOUBLE DEFAULT 0,
    FOREIGN KEY (MaDL) REFERENCES DAILY(MaDaiLy)
);

-- 11. Bảng CHI TIẾT PHIẾU XUẤT HÀNG
CREATE TABLE CT_PHIEUXUATHANG (
    SoPhieuXuat INT,
    MaMH INT,
    SoLuongXuat INT,
    ThanhTien DOUBLE,
    PRIMARY KEY (SoPhieuXuat, MaMH),
    FOREIGN KEY (SoPhieuXuat) REFERENCES PHIEUXUATHANG(SoPhieuXuat),
    FOREIGN KEY (MaMH) REFERENCES MATHANG(MaMatHang)
);

-- 12. Bảng PHIẾU THU TIỀN
CREATE TABLE PHIEUTHUTIEN (
    SoPhieuThu INT AUTO_INCREMENT PRIMARY KEY,
    MaDaiLy INT,
    NgayThuTien DATE,
    SoTienThu DOUBLE DEFAULT 0,
    FOREIGN KEY (MaDaiLy) REFERENCES DAILY(MaDaiLy)
);

-- 13. Bảng BÁO CÁO DOANH THU (Bảng cha)
CREATE TABLE BCDT (
    MaBCDT INT AUTO_INCREMENT PRIMARY KEY,
    Thang INT,
    Nam INT,
    TongDoanhThu DOUBLE DEFAULT 0
);

-- 14. Bảng CHI TIẾT BÁO CÁO DOANH THU (Bảng con)
CREATE TABLE CT_BCDT (
    MaBCDT INT,
    MaDaiLy INT,
    SoLuongPhieuXuat INT DEFAULT 0,
    TongTriGia DOUBLE DEFAULT 0,
    TiLe DOUBLE,
    PRIMARY KEY (MaBCDT, MaDaiLy),
    FOREIGN KEY (MaBCDT) REFERENCES BCDT(MaBCDT),
    FOREIGN KEY (MaDaiLy) REFERENCES DAILY(MaDaiLy)
);

-- 15. Bảng BÁO CÁO CÔNG NỢ (Bảng cha)
CREATE TABLE BCCN (
    MaDaiLy INT,
    Thang INT,
    Nam INT,
    NoDau DECIMAL(15, 2) DEFAULT 0,
    NoCuoi DECIMAL(15, 2) DEFAULT 0,
    PhatSinh DECIMAL(15, 2) DEFAULT 0,
    
    -- Khai báo khóa chính tổ hợp gồm 3 cột
    PRIMARY KEY (MaDaiLy, Thang, Nam),
    
    -- Khai báo khóa ngoại liên kết với bảng DaiLy (nếu có)
    CONSTRAINT FK_BCCN_DaiLy FOREIGN KEY (MaDaiLy) REFERENCES DAILY(MaDaiLy)
);

CREATE TABLE TAIKHOAN (
    MaTaiKhoan INT AUTO_INCREMENT PRIMARY KEY,
    TenDangNhap VARCHAR(50) NOT NULL UNIQUE,
    MatKhau VARCHAR(255) NOT NULL,
    Quyen VARCHAR(20) DEFAULT 'ADMIN'
);

-- 17. CHÈN DỮ LIỆU QUY ĐỊNH (Theo ảnh bạn gửi)
INSERT INTO THAMSO (TenThamSo, GiaTri) VALUES 
('SoDailyToiDa', 4),
('ApDungQDKiemTraSoTienThu', 1),
('TyLeXuat', 1.02);