// File: types/index.ts — TypeScript interfaces cho toàn bộ ứng dụng
// Khớp 100% với database schema SE104_database.sql

// ==================== ENTITIES ====================

export interface DaiLy {
    MaDaiLy: number;
    TenDaiLy: string;
    LoaiDaily: number;
    TenLoaiDaily: string;  // SQL alias
    MaLoaiDaily: number;
    NoToiDa: number;
    DienThoai: string | null;
    DiaChi: string | null;
    NgayTiepNhan: string;
    MaQuan: number;
    TenQuan: string;  // JOIN alias
    Email: string;
    TienNo: number;
}

export interface Quan {
    MaQuan: number;
    TenQuan: string;
}

export interface LoaiDaiLy {
    MaLoaiDaily: number;
    LoaiDaily: string;
    MoTa: string;
    NoToiDa: number;
}

export interface DVT {
    MaDVT: number;
    TenDVT: string;
}

export interface MatHang {
    MaMatHang: number;
    TenMatHang: string;
    MaDVT: number;
    TenDVT: string;  // JOIN alias
    SoLuongHang: number;
    DonGiaXuat: number;
}

export interface ThamSo {
    TenThamSo: string;
    GiaTri: number;
}

// ==================== GIAO DỊCH ====================

export interface PhieuNhap {
    SoPhieuNhap: number;
    NgayLapPhieu: string;
    TongTien: number;
    chiTiet?: CTPhieuNhap[];
}

export interface CTPhieuNhap {
    SoPhieuNhap: number;
    MaMatHang: number;
    TenMatHang?: string;
    SoLuongNhap: number;
    DonGiaNhap: number;
    ThanhTien: number;
}

export interface PhieuXuat {
    SoPhieuXuat: number;
    MaDL: number;
    TenDaiLy?: string;
    NgayLap: string;
    TongTien: number;
    SoTienTra: number;
    ConLai: number;
    chiTiet?: CTPhieuXuat[];
}

export interface CTPhieuXuat {
    SoPhieuXuat: number;
    MaMH: number;
    TenMatHang?: string;
    SoLuongXuat: number;
    ThanhTien: number;
}

export interface PhieuThu {
    SoPhieuThu: number;
    MaDaiLy: number;
    TenDaiLy?: string;
    NgayThuTien: string;
    SoTienThu: number;
}

// ==================== BÁO CÁO ====================

export interface BaoCaoDoanhThu {
    MaBCDT: number;
    Thang: number;
    Nam: number;
    TongDoanhThu: number;
    chiTiet?: CTBaoCaoDoanhThu[];
}

export interface CTBaoCaoDoanhThu {
    MaBCDT: number;
    MaDaiLy: number;
    TenDaiLy?: string;
    SoLuongPhieuXuat: number;
    TongTriGia: number;
    TiLe: number;
}

export interface BaoCaoCongNo {
    MaDaiLy: number;
    TenDaiLy?: string;
    Thang: number;
    Nam: number;
    NoDau: number;
    NoCuoi: number;
    PhatSinh: number;
}

// ==================== DASHBOARD ====================

export interface ThongKe {
    tongDaiLy: number;
    tongMatHang: number;
    phieuXuatThang: number;
    doanhThuThang: number;
}

// ==================== AUTH ====================

export interface User {
    id: number;
    username: string;
    role: 'ADMIN' | 'USER';
    token: string;
}

export interface LoginResponse {
    message: string;
    token: string;
    thongTinUser: {
        id: number;
        ten: string;
        quyen: string;
    };
}

// ==================== API RESPONSE ====================

export interface ApiListResponse<T> {
    message?: string;
    soLuong?: number;
    data: T[];
}

export interface ApiMessage {
    message?: string;
    error?: string;
}
