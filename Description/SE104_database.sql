-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th6 03, 2026 lúc 03:21 PM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `quanlydaily`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `bccn`
--

CREATE TABLE `bccn` (
  `MaDaiLy` int(11) NOT NULL,
  `Thang` int(11) NOT NULL,
  `Nam` int(11) NOT NULL,
  `NoDau` decimal(15,2) DEFAULT 0.00,
  `NoCuoi` decimal(15,2) DEFAULT 0.00,
  `PhatSinh` decimal(15,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `bcdt`
--

CREATE TABLE `bcdt` (
  `MaBCDT` int(11) NOT NULL,
  `Thang` int(11) DEFAULT NULL,
  `Nam` int(11) DEFAULT NULL,
  `TongDoanhThu` decimal(15,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `ct_bcdt`
--

CREATE TABLE `ct_bcdt` (
  `MaBCDT` int(11) NOT NULL,
  `MaDaiLy` int(11) NOT NULL,
  `SoLuongPhieuXuat` int(11) DEFAULT 0,
  `TongTriGia` decimal(15,2) DEFAULT 0.00,
  `TiLe` double DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `ct_phieunhaphang`
--

CREATE TABLE `ct_phieunhaphang` (
  `SoPhieuNhap` int(11) NOT NULL,
  `MaMatHang` int(11) NOT NULL,
  `SoLuongNhap` int(11) DEFAULT NULL,
  `DonGiaNhap` decimal(15,2) DEFAULT NULL,
  `ThanhTien` decimal(15,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `ct_phieunhaphang`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `ct_phieuxuathang`
--

CREATE TABLE `ct_phieuxuathang` (
  `SoPhieuXuat` int(11) NOT NULL,
  `MaMH` int(11) NOT NULL,
  `SoLuongXuat` int(11) DEFAULT NULL,
  `ThanhTien` decimal(15,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `ct_phieuxuathang`
--


-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `daily`
--

CREATE TABLE `daily` (
  `MaDaiLy` int(11) NOT NULL,
  `LoaiDaily` int(11) DEFAULT NULL,
  `TenDaiLy` varchar(100) NOT NULL,
  `DienThoai` varchar(15) DEFAULT NULL,
  `DiaChi` varchar(200) DEFAULT NULL,
  `NgayTiepNhan` date DEFAULT NULL,
  `MaQuan` int(11) DEFAULT NULL,
  `Email` varchar(255) NOT NULL,
  `TienNo` decimal(15,2) DEFAULT 0.00,
  `TrangThai` int(11) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `daily`
--


-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `dvt`
--

CREATE TABLE `dvt` (
  `MaDVT` int(11) NOT NULL,
  `TenDVT` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `dvt`
--



-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `loaidaily`
--

CREATE TABLE `loaidaily` (
  `MaLoaiDaily` int(11) NOT NULL,
  `LoaiDaily` varchar(50) NOT NULL,
  `MoTa` varchar(100) NOT NULL,
  `NoToiDa` decimal(15,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `loaidaily`
--


-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `mathang`
--

CREATE TABLE `mathang` (
  `MaMatHang` int(11) NOT NULL,
  `TenMatHang` varchar(100) NOT NULL,
  `MaDVT` int(11) DEFAULT NULL,
  `SoLuongHang` int(11) DEFAULT 0,
  `DonGiaXuat` decimal(15,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `mathang`
--



-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `nhatky`
--

CREATE TABLE `nhatky` (
  `MaLog` int(11) NOT NULL,
  `TenDangNhap` varchar(50) NOT NULL,
  `HanhDong` varchar(255) NOT NULL,
  `ChiTiet` text DEFAULT NULL,
  `ThoiGian` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `phieunhaphang`
--

CREATE TABLE `phieunhaphang` (
  `SoPhieuNhap` int(11) NOT NULL,
  `NgayLapPhieu` date DEFAULT NULL,
  `TongTien` decimal(15,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `phieunhaphang`
--


-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `phieuthutien`
--

CREATE TABLE `phieuthutien` (
  `SoPhieuThu` int(11) NOT NULL,
  `MaDaiLy` int(11) DEFAULT NULL,
  `NgayThuTien` date DEFAULT NULL,
  `SoTienThu` decimal(15,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `phieuthutien`
--



-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `phieuxuathang`
--

CREATE TABLE `phieuxuathang` (
  `SoPhieuXuat` int(11) NOT NULL,
  `MaDL` int(11) DEFAULT NULL,
  `NgayLap` date DEFAULT NULL,
  `TongTien` decimal(15,2) DEFAULT 0.00,
  `SoTienTra` decimal(15,2) DEFAULT 0.00,
  `ConLai` decimal(15,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `phieuxuathang`
--


-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `quan`
--

CREATE TABLE `quan` (
  `MaQuan` int(11) NOT NULL,
  `TenQuan` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `quan`
--


-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `taikhoan`
--

CREATE TABLE `taikhoan` (
  `MaTaiKhoan` int(11) NOT NULL,
  `TenDangNhap` varchar(50) NOT NULL,
  `MatKhau` varchar(255) NOT NULL,
  `Quyen` varchar(20) DEFAULT 'ADMIN'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `taikhoan`
--


-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `thamso`
--

CREATE TABLE `thamso` (
  `TenThamSo` varchar(50) NOT NULL,
  `GiaTri` double NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `thamso`
--

INSERT INTO `thamso` (`TenThamSo`, `GiaTri`) VALUES
('ApDungQDKiemTraSoTienThu', 1),
('SoDailyToiDa', 4),
('TyLeXuat', 1.12);

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `bccn`
--
ALTER TABLE `bccn`
  ADD PRIMARY KEY (`MaDaiLy`,`Thang`,`Nam`);

--
-- Chỉ mục cho bảng `bcdt`
--
ALTER TABLE `bcdt`
  ADD PRIMARY KEY (`MaBCDT`);

--
-- Chỉ mục cho bảng `ct_bcdt`
--
ALTER TABLE `ct_bcdt`
  ADD PRIMARY KEY (`MaBCDT`,`MaDaiLy`),
  ADD KEY `MaDaiLy` (`MaDaiLy`);

--
-- Chỉ mục cho bảng `ct_phieunhaphang`
--
ALTER TABLE `ct_phieunhaphang`
  ADD PRIMARY KEY (`SoPhieuNhap`,`MaMatHang`),
  ADD KEY `MaMatHang` (`MaMatHang`);

--
-- Chỉ mục cho bảng `ct_phieuxuathang`
--
ALTER TABLE `ct_phieuxuathang`
  ADD PRIMARY KEY (`SoPhieuXuat`,`MaMH`),
  ADD KEY `MaMH` (`MaMH`);

--
-- Chỉ mục cho bảng `daily`
--
ALTER TABLE `daily`
  ADD PRIMARY KEY (`MaDaiLy`),
  ADD UNIQUE KEY `Email` (`Email`),
  ADD KEY `LoaiDaily` (`LoaiDaily`),
  ADD KEY `MaQuan` (`MaQuan`);

--
-- Chỉ mục cho bảng `dvt`
--
ALTER TABLE `dvt`
  ADD PRIMARY KEY (`MaDVT`);

--
-- Chỉ mục cho bảng `loaidaily`
--
ALTER TABLE `loaidaily`
  ADD PRIMARY KEY (`MaLoaiDaily`),
  ADD UNIQUE KEY `uq_loaidaily` (`LoaiDaily`);

--
-- Chỉ mục cho bảng `mathang`
--
ALTER TABLE `mathang`
  ADD PRIMARY KEY (`MaMatHang`),
  ADD UNIQUE KEY `uq_tenmathang` (`TenMatHang`),
  ADD KEY `MaDVT` (`MaDVT`);

--
-- Chỉ mục cho bảng `nhatky`
--
ALTER TABLE `nhatky`
  ADD PRIMARY KEY (`MaLog`);

--
-- Chỉ mục cho bảng `phieunhaphang`
--
ALTER TABLE `phieunhaphang`
  ADD PRIMARY KEY (`SoPhieuNhap`);

--
-- Chỉ mục cho bảng `phieuthutien`
--
ALTER TABLE `phieuthutien`
  ADD PRIMARY KEY (`SoPhieuThu`),
  ADD KEY `MaDaiLy` (`MaDaiLy`);

--
-- Chỉ mục cho bảng `phieuxuathang`
--
ALTER TABLE `phieuxuathang`
  ADD PRIMARY KEY (`SoPhieuXuat`),
  ADD KEY `MaDL` (`MaDL`);

--
-- Chỉ mục cho bảng `quan`
--
ALTER TABLE `quan`
  ADD PRIMARY KEY (`MaQuan`),
  ADD UNIQUE KEY `uq_tenquan` (`TenQuan`);

--
-- Chỉ mục cho bảng `taikhoan`
--
ALTER TABLE `taikhoan`
  ADD PRIMARY KEY (`MaTaiKhoan`),
  ADD UNIQUE KEY `TenDangNhap` (`TenDangNhap`);

--
-- Chỉ mục cho bảng `thamso`
--
ALTER TABLE `thamso`
  ADD PRIMARY KEY (`TenThamSo`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `bcdt`
--
ALTER TABLE `bcdt`
  MODIFY `MaBCDT` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `daily`
--
ALTER TABLE `daily`
  MODIFY `MaDaiLy` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `dvt`
--
ALTER TABLE `dvt`
  MODIFY `MaDVT` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `loaidaily`
--
ALTER TABLE `loaidaily`
  MODIFY `MaLoaiDaily` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `mathang`
--
ALTER TABLE `mathang`
  MODIFY `MaMatHang` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `nhatky`
--
ALTER TABLE `nhatky`
  MODIFY `MaLog` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `phieunhaphang`
--
ALTER TABLE `phieunhaphang`
  MODIFY `SoPhieuNhap` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `phieuthutien`
--
ALTER TABLE `phieuthutien`
  MODIFY `SoPhieuThu` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `phieuxuathang`
--
ALTER TABLE `phieuxuathang`
  MODIFY `SoPhieuXuat` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT cho bảng `quan`
--
ALTER TABLE `quan`
  MODIFY `MaQuan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `taikhoan`
--
ALTER TABLE `taikhoan`
  MODIFY `MaTaiKhoan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `bccn`
--
ALTER TABLE `bccn`
  ADD CONSTRAINT `FK_BCCN_DaiLy` FOREIGN KEY (`MaDaiLy`) REFERENCES `daily` (`MaDaiLy`);

--
-- Các ràng buộc cho bảng `ct_bcdt`
--
ALTER TABLE `ct_bcdt`
  ADD CONSTRAINT `ct_bcdt_ibfk_1` FOREIGN KEY (`MaBCDT`) REFERENCES `bcdt` (`MaBCDT`),
  ADD CONSTRAINT `ct_bcdt_ibfk_2` FOREIGN KEY (`MaDaiLy`) REFERENCES `daily` (`MaDaiLy`);

--
-- Các ràng buộc cho bảng `ct_phieunhaphang`
--
ALTER TABLE `ct_phieunhaphang`
  ADD CONSTRAINT `ct_phieunhaphang_ibfk_1` FOREIGN KEY (`SoPhieuNhap`) REFERENCES `phieunhaphang` (`SoPhieuNhap`),
  ADD CONSTRAINT `ct_phieunhaphang_ibfk_2` FOREIGN KEY (`MaMatHang`) REFERENCES `mathang` (`MaMatHang`);

--
-- Các ràng buộc cho bảng `ct_phieuxuathang`
--
ALTER TABLE `ct_phieuxuathang`
  ADD CONSTRAINT `ct_phieuxuathang_ibfk_1` FOREIGN KEY (`SoPhieuXuat`) REFERENCES `phieuxuathang` (`SoPhieuXuat`),
  ADD CONSTRAINT `ct_phieuxuathang_ibfk_2` FOREIGN KEY (`MaMH`) REFERENCES `mathang` (`MaMatHang`);

--
-- Các ràng buộc cho bảng `daily`
--
ALTER TABLE `daily`
  ADD CONSTRAINT `daily_ibfk_1` FOREIGN KEY (`LoaiDaily`) REFERENCES `loaidaily` (`MaLoaiDaily`),
  ADD CONSTRAINT `daily_ibfk_2` FOREIGN KEY (`MaQuan`) REFERENCES `quan` (`MaQuan`);

--
-- Các ràng buộc cho bảng `mathang`
--
ALTER TABLE `mathang`
  ADD CONSTRAINT `mathang_ibfk_1` FOREIGN KEY (`MaDVT`) REFERENCES `dvt` (`MaDVT`);

--
-- Các ràng buộc cho bảng `phieuthutien`
--
ALTER TABLE `phieuthutien`
  ADD CONSTRAINT `phieuthutien_ibfk_1` FOREIGN KEY (`MaDaiLy`) REFERENCES `daily` (`MaDaiLy`);

--
-- Các ràng buộc cho bảng `phieuxuathang`
--
ALTER TABLE `phieuxuathang`
  ADD CONSTRAINT `phieuxuathang_ibfk_1` FOREIGN KEY (`MaDL`) REFERENCES `daily` (`MaDaiLy`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
