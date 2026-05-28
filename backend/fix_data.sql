SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Xóa tất cả dữ liệu
TRUNCATE TABLE CT_PHIEUXUATHANG;
TRUNCATE TABLE CT_PHIEUNHAPHANG;
TRUNCATE TABLE PHIEUTHUTIEN;
TRUNCATE TABLE PHIEUXUATHANG;
TRUNCATE TABLE PHIEUNHAPHANG;
TRUNCATE TABLE CT_BCDT;
TRUNCATE TABLE BCCN;
TRUNCATE TABLE BCDT;
TRUNCATE TABLE DAILY;
TRUNCATE TABLE MATHANG;
TRUNCATE TABLE DVT;
TRUNCATE TABLE LOAIDAILY;
TRUNCATE TABLE QUAN;

SET FOREIGN_KEY_CHECKS = 1;

-- Thêm lại dữ liệu đúng UTF-8
INSERT INTO QUAN (MaQuan, TenQuan) VALUES (1,'Quận 1'),(2,'Quận 2'),(3,'Quận 3'),(4,'Quận Tân Bình');

INSERT INTO LOAIDAILY (MaLoaiDaily, LoaiDaily, MoTa, NoToiDa) VALUES 
(1,'Loại 1','Đại lý cấp 1',20000000),
(2,'Loại 2','Đại lý cấp 2',10000000);

INSERT INTO DVT (MaDVT, TenDVT) VALUES (1,'Cái'),(2,'Hộp'),(3,'Thùng'),(4,'Kg');

INSERT INTO MATHANG (MaMatHang, TenMatHang, MaDVT, SoLuongHang, DonGiaXuat) VALUES 
(1,'Kem chống nắng', 1, 100, 250000),
(2,'Sữa rửa mặt', 1, 200, 180000),
(3,'Nước hoa hồng', 2, 150, 320000);

INSERT INTO DAILY (MaDaiLy, TenDaiLy, LoaiDaily, DienThoai, DiaChi, MaQuan, NgayTiepNhan, Email, TienNo) VALUES 
(1,'Đại lý A', 1, '0901234567', '123 Nguyễn Thị Minh Khai, Quận 1', 1, '2024-01-15', 'dailyA@example.com', 1500000),
(2,'Đại lý B', 2, '0902345678', '456 Lê Lợi, Quận 3', 3, '2024-02-20', 'dailyB@example.com', 500000),
(3,'Đại lý C', 1, '0903456789', '789 Trần Hưng Đạo, Quận 5', 4, '2024-03-10', 'dailyC@example.com', 0),
(4,'Đại lý D', 2, '0904567890', '111 Hai Bà Trưng, Quận 1', 1, '2024-04-05', 'dailyD@example.com', 2000000);
