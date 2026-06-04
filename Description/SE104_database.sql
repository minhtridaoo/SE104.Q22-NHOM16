-- 1. Khởi tạo Database
CREATE DATABASE IF NOT EXISTS QuanLyDaiLy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE QuanLyDaiLy;

-- 2. Bảng QUẬN
CREATE TABLE QUAN (
    MaQuan INT AUTO_INCREMENT PRIMARY KEY,
    TenQuan VARCHAR(50) NOT NULL UNIQUE
);

-- 3. Bảng ĐƠN VỊ TÍNH
CREATE TABLE DVT (
    MaDVT INT AUTO_INCREMENT PRIMARY KEY,
    TenDVT VARCHAR(50) NOT NULL
);

-- 4. Bảng LOẠI ĐẠI LÝ
CREATE TABLE LOAIDAILY (
    MaLoaiDaily INT AUTO_INCREMENT PRIMARY KEY,
    LoaiDaily VARCHAR(50) NOT NULL UNIQUE,
    MoTa VARCHAR(100) NOT NULL,
    NoToiDa DECIMAL(15, 2) NOT NULL -- Cập nhật: DOUBLE -> DECIMAL
);

-- 5. Bảng THAM SỐ (Nơi lưu các quy định 1.1, 1.2, 4.2...)
CREATE TABLE THAMSO (
    TenThamSo VARCHAR(50) PRIMARY KEY,
    GiaTri DOUBLE NOT NULL -- Giữ DOUBLE vì chứa cả số lượng (nguyên) và tỷ lệ (thập phân)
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
    TienNo DECIMAL(15, 2) DEFAULT 0, -- Cập nhật: DOUBLE -> DECIMAL
    FOREIGN KEY (LoaiDaily) REFERENCES LOAIDAILY(MaLoaiDaily),
    FOREIGN KEY (MaQuan) REFERENCES QUAN(MaQuan)
);

-- 7. Bảng MẶT HÀNG
CREATE TABLE MATHANG (
    MaMatHang INT AUTO_INCREMENT PRIMARY KEY,
    TenMatHang VARCHAR(100) NOT NULL UNIQUE,
    MaDVT INT,
    SoLuongHang INT DEFAULT 0,
    DonGiaXuat DECIMAL(15, 2), -- Cập nhật: DOUBLE -> DECIMAL
    FOREIGN KEY (MaDVT) REFERENCES DVT(MaDVT)
);

-- 8. Bảng PHIẾU NHẬP HÀNG
CREATE TABLE PHIEUNHAPHANG (
    SoPhieuNhap INT AUTO_INCREMENT PRIMARY KEY,
    NgayLapPhieu DATE,
    TongTien DECIMAL(15, 2) DEFAULT 0 -- Cập nhật: DOUBLE -> DECIMAL
);

-- 9. Bảng CHI TIẾT PHIẾU NHẬP HÀNG
CREATE TABLE CT_PHIEUNHAPHANG (
    SoPhieuNhap INT,
    MaMatHang INT,
    SoLuongNhap INT,
    DonGiaNhap DECIMAL(15, 2), -- Cập nhật: DOUBLE -> DECIMAL
    ThanhTien DECIMAL(15, 2),  -- Cập nhật: DOUBLE -> DECIMAL
    PRIMARY KEY (SoPhieuNhap, MaMatHang),
    FOREIGN KEY (SoPhieuNhap) REFERENCES PHIEUNHAPHANG(SoPhieuNhap),
    FOREIGN KEY (MaMatHang) REFERENCES MATHANG(MaMatHang)
);

-- 10. Bảng PHIẾU XUẤT HÀNG
CREATE TABLE PHIEUXUATHANG (
    SoPhieuXuat INT AUTO_INCREMENT PRIMARY KEY,
    MaDL INT,
    NgayLap DATE,
    TongTien DECIMAL(15, 2) DEFAULT 0,  -- Cập nhật: DOUBLE -> DECIMAL
    SoTienTra DECIMAL(15, 2) DEFAULT 0, -- Cập nhật: DOUBLE -> DECIMAL
    ConLai DECIMAL(15, 2) DEFAULT 0,    -- Cập nhật: DOUBLE -> DECIMAL
    FOREIGN KEY (MaDL) REFERENCES DAILY(MaDaiLy)
);

-- 11. Bảng CHI TIẾT PHIẾU XUẤT HÀNG
CREATE TABLE CT_PHIEUXUATHANG (
    SoPhieuXuat INT,
    MaMH INT,
    SoLuongXuat INT,
    ThanhTien DECIMAL(15, 2), -- Cập nhật: DOUBLE -> DECIMAL
    PRIMARY KEY (SoPhieuXuat, MaMH),
    FOREIGN KEY (SoPhieuXuat) REFERENCES PHIEUXUATHANG(SoPhieuXuat),
    FOREIGN KEY (MaMH) REFERENCES MATHANG(MaMatHang)
);

-- 12. Bảng PHIẾU THU TIỀN
CREATE TABLE PHIEUTHUTIEN (
    SoPhieuThu INT AUTO_INCREMENT PRIMARY KEY,
    MaDaiLy INT,
    NgayThuTien DATE,
    SoTienThu DECIMAL(15, 2) DEFAULT 0, -- Cập nhật: DOUBLE -> DECIMAL
    FOREIGN KEY (MaDaiLy) REFERENCES DAILY(MaDaiLy)
);

-- 13. Bảng BÁO CÁO DOANH THU (Bảng cha)
CREATE TABLE BCDT (
    MaBCDT INT AUTO_INCREMENT PRIMARY KEY,
    Thang INT,
    Nam INT,
    TongDoanhThu DECIMAL(15, 2) DEFAULT 0 -- Cập nhật: DOUBLE -> DECIMAL
);

-- 14. Bảng CHI TIẾT BÁO CÁO DOANH THU (Bảng con)
CREATE TABLE CT_BCDT (
    MaBCDT INT,
    MaDaiLy INT,
    SoLuongPhieuXuat INT DEFAULT 0,
    TongTriGia DECIMAL(15, 2) DEFAULT 0, -- Cập nhật: DOUBLE -> DECIMAL
    TiLe DOUBLE, -- Giữ DOUBLE vì đây là tỷ lệ phần trăm (ratio)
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
    
    PRIMARY KEY (MaDaiLy, Thang, Nam),
    CONSTRAINT FK_BCCN_DaiLy FOREIGN KEY (MaDaiLy) REFERENCES DAILY(MaDaiLy)
);

-- 16. Bảng TÀI KHOẢN (Quản lý đăng nhập)
CREATE TABLE TAIKHOAN (
    MaTaiKhoan INT AUTO_INCREMENT PRIMARY KEY,
    TenDangNhap VARCHAR(50) NOT NULL UNIQUE,
    MatKhau VARCHAR(255) NOT NULL,
    Quyen VARCHAR(20) DEFAULT 'ADMIN'
);

-- 17. Bảng NHẬT KÝ HOẠT ĐỘNG (Audit Trail)
CREATE TABLE NHATKY (
    MaLog INT AUTO_INCREMENT PRIMARY KEY,
    TenDangNhap VARCHAR(50) NOT NULL,
    HanhDong VARCHAR(255) NOT NULL,
    ChiTiet TEXT,
    ThoiGian TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 18. CHÈN DỮ LIỆU QUY ĐỊNH
INSERT INTO THAMSO (TenThamSo, GiaTri) VALUES 
('SoDailyToiDa', 4),
('ApDungQDKiemTraSoTienThu', 1),
('TyLeXuat', 1.02); 

-- Cập nhật trạng thái (Đang hoạt động / Ngừng hoạt động)
ALTER TABLE DAILY
ADD COLUMN TrangThai TINYINT DEFAULT 1;
