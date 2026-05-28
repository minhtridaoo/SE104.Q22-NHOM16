const db = require('../config/db');

const giaoDichModel = {
    // 1. Lập Phiếu Nhập
    lapPhieuNhap: async (ngayLap, tongTien, chiTietNhap) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Lấy TyLeXuat từ THAMSO để tính DonGiaXuat
            const [thamSoRows] = await connection.query(
                "SELECT GiaTri FROM THAMSO WHERE TenThamSo = 'TyLeXuat'"
            );
            const tyLeXuat = thamSoRows.length > 0 ? thamSoRows[0].GiaTri : 102;

            // Insert Phiếu Nhập
            const [phieu] = await connection.query(
                'INSERT INTO PHIEUNHAPHANG (NgayLapPhieu, TongTien) VALUES (?, ?)',
                [ngayLap, tongTien]
            );
            const soPhieuNhap = phieu.insertId;

            // Insert Chi Tiết Nhập & Cập nhật kho + DonGiaXuat
            for (let item of chiTietNhap) {
                await connection.query(
                    'INSERT INTO CT_PHIEUNHAPHANG (SoPhieuNhap, MaMatHang, SoLuongNhap, DonGiaNhap, ThanhTien) VALUES (?, ?, ?, ?, ?)',
                    [soPhieuNhap, item.MaMatHang, item.SoLuongNhap, item.DonGiaNhap, item.ThanhTien]
                );

                // Cập nhật tăng SoLuongHang + tính DonGiaXuat = DonGiaNhap × (TyLeXuat / 100)
                const donGiaXuat = Math.round(item.DonGiaNhap * (tyLeXuat / 100));
                await connection.query(
                    'UPDATE MATHANG SET SoLuongHang = SoLuongHang + ?, DonGiaXuat = ? WHERE MaMatHang = ?',
                    [item.SoLuongNhap, donGiaXuat, item.MaMatHang]
                );
            }

            await connection.commit();
            return soPhieuNhap;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 2. Lập Phiếu Xuất
    lapPhieuXuat: async (maDL, ngayXuat, tongTien, soTienTra, conLai, chiTietXuat) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Insert Phiếu Xuất (Khớp các cột MaDL, NgayLap, TongTien, SoTienTra, ConLai)
            const [phieu] = await connection.query(
                'INSERT INTO PHIEUXUATHANG (MaDL, NgayLap, TongTien, SoTienTra, ConLai) VALUES (?, ?, ?, ?, ?)',
                [maDL, ngayXuat, tongTien, soTienTra, conLai]
            );
            const maPhieuXuat = phieu.insertId;

            for (let item of chiTietXuat) {
                // Kiểm tra kho trước
                const [hang] = await connection.query('SELECT SoLuongHang FROM MATHANG WHERE MaMatHang = ? FOR UPDATE', [item.MaMatHang]);
                if (Number(hang[0].SoLuongHang) - Number(item.SoLuongXuat) < 0) {
                    throw new Error(`Mặt hàng ${item.MaMatHang} không đủ tồn kho!`);
                }

                // Insert Chi Tiết Xuất (Bỏ DonGiaXuat vì DB không có)
                await connection.query(
                    'INSERT INTO CT_PHIEUXUATHANG (SoPhieuXuat, MaMH, SoLuongXuat, ThanhTien) VALUES (?, ?, ?, ?)',
                    [maPhieuXuat, item.MaMatHang, item.SoLuongXuat, item.ThanhTien]
                );

                // Cập nhật giảm SoLuongHang
                await connection.query(
                    'UPDATE MATHANG SET SoLuongHang = SoLuongHang - ? WHERE MaMatHang = ?',
                    [item.SoLuongXuat, item.MaMatHang]
                );
            }

            // Cập nhật tăng nợ cho đại lý (Chỉ nợ phần ConLai)
            await connection.query('UPDATE DAILY SET TienNo = TienNo + ? WHERE MaDaiLy = ?', [conLai, maDL]);

            await connection.commit();
            return maPhieuXuat;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 3. Lập Phiếu Thu Tiền
    lapPhieuThu: async (maDL, ngayThu, soTienThu) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Chuẩn 3 cột của DB
            const [phieu] = await connection.query(
                'INSERT INTO PHIEUTHUTIEN (MaDaiLy, NgayThuTien, SoTienThu) VALUES (?, ?, ?)',
                [maDL, ngayThu, soTienThu]
            );

            // Giảm nợ
            await connection.query('UPDATE DAILY SET TienNo = TienNo - ? WHERE MaDaiLy = ?', [soTienThu, maDL]);

            await connection.commit();
            return phieu.insertId;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 4. Lấy thông tin Nợ
    layThongTinDaiLy: async (maDL) => {
        const sql = `
            SELECT d.TienNo, l.NoToiDa
            FROM DAILY d
            JOIN LOAIDAILY l ON d.LoaiDaily = l.MaLoaiDaily
            WHERE d.MaDaiLy = ?
        `;
        const [rows] = await db.query(sql, [maDL]);
        return rows.length > 0 ? rows[0] : null;
    },

    // 5. Lấy danh sách Phiếu Nhập (MỚI THÊM)
    getDanhSachPhieuNhap: async () => {
        const sql = `
            SELECT p.SoPhieuNhap, p.NgayLapPhieu, p.TongTien,
                   ct.MaMatHang, ct.SoLuongNhap, ct.DonGiaNhap, ct.ThanhTien,
                   m.TenMatHang, d.TenDVT
            FROM PHIEUNHAPHANG p
            LEFT JOIN CT_PHIEUNHAPHANG ct ON p.SoPhieuNhap = ct.SoPhieuNhap
            LEFT JOIN MATHANG m ON ct.MaMatHang = m.MaMatHang
            LEFT JOIN DVT d ON m.MaDVT = d.MaDVT
            ORDER BY p.SoPhieuNhap DESC
        `;
        const [rows] = await db.query(sql);
        
        // Gom nhóm theo phiếu
        const phieuMap = {};
        for (let row of rows) {
            if (!phieuMap[row.SoPhieuNhap]) {
                phieuMap[row.SoPhieuNhap] = {
                    SoPhieuNhap: row.SoPhieuNhap,
                    NgayLapPhieu: row.NgayLapPhieu,
                    TongTien: row.TongTien,
                    chiTiet: []
                };
            }
            if (row.MaMatHang) {
                phieuMap[row.SoPhieuNhap].chiTiet.push({
                    MaMatHang: row.MaMatHang,
                    TenMatHang: row.TenMatHang,
                    TenDVT: row.TenDVT,
                    SoLuongNhap: row.SoLuongNhap,
                    DonGiaNhap: row.DonGiaNhap,
                    ThanhTien: row.ThanhTien
                });
            }
        }
        return Object.values(phieuMap);
    },

    // 6. Lấy danh sách Phiếu Xuất (MỚI THÊM)
    getDanhSachPhieuXuat: async () => {
        const sql = `
            SELECT p.SoPhieuXuat, p.MaDL, p.NgayLap, p.TongTien, p.SoTienTra, p.ConLai,
                   dl.TenDaiLy,
                   ct.MaMH, ct.SoLuongXuat, ct.ThanhTien AS ThanhTienCT,
                   m.TenMatHang, d.TenDVT
            FROM PHIEUXUATHANG p
            LEFT JOIN DAILY dl ON p.MaDL = dl.MaDaiLy
            LEFT JOIN CT_PHIEUXUATHANG ct ON p.SoPhieuXuat = ct.SoPhieuXuat
            LEFT JOIN MATHANG m ON ct.MaMH = m.MaMatHang
            LEFT JOIN DVT d ON m.MaDVT = d.MaDVT
            ORDER BY p.SoPhieuXuat DESC
        `;
        const [rows] = await db.query(sql);
        
        const phieuMap = {};
        for (let row of rows) {
            if (!phieuMap[row.SoPhieuXuat]) {
                phieuMap[row.SoPhieuXuat] = {
                    SoPhieuXuat: row.SoPhieuXuat,
                    MaDL: row.MaDL,
                    TenDaiLy: row.TenDaiLy,
                    NgayLap: row.NgayLap,
                    TongTien: row.TongTien,
                    SoTienTra: row.SoTienTra,
                    ConLai: row.ConLai,
                    chiTiet: []
                };
            }
            if (row.MaMH) {
                phieuMap[row.SoPhieuXuat].chiTiet.push({
                    MaMatHang: row.MaMH,
                    TenMatHang: row.TenMatHang,
                    TenDVT: row.TenDVT,
                    SoLuongXuat: row.SoLuongXuat,
                    ThanhTien: row.ThanhTienCT
                });
            }
        }
        return Object.values(phieuMap);
    },

    // 7. Lấy danh sách Phiếu Thu (MỚI THÊM)
    getDanhSachPhieuThu: async () => {
        const sql = `
            SELECT p.SoPhieuThu, p.MaDaiLy, p.NgayThuTien, p.SoTienThu,
                   dl.TenDaiLy, dl.TienNo AS TienNoHienTai
            FROM PHIEUTHUTIEN p
            LEFT JOIN DAILY dl ON p.MaDaiLy = dl.MaDaiLy
            ORDER BY p.SoPhieuThu DESC
        `;
        const [rows] = await db.query(sql);
        return rows;
    },

    // 8. Thống kê Dashboard (MỚI THÊM)
    getThongKe: async () => {
        const [daiLy] = await db.query('SELECT COUNT(*) as total FROM DAILY');
        const [matHang] = await db.query('SELECT COUNT(*) as total FROM MATHANG');
        const [phieuXuat] = await db.query(`
            SELECT COUNT(*) as total, COALESCE(SUM(TongTien), 0) as doanhThu
            FROM PHIEUXUATHANG 
            WHERE MONTH(NgayLap) = MONTH(CURDATE()) AND YEAR(NgayLap) = YEAR(CURDATE())
        `);
        return {
            tongDaiLy: daiLy[0].total,
            tongMatHang: matHang[0].total,
            phieuXuatThang: phieuXuat[0].total,
            doanhThuThang: phieuXuat[0].doanhThu
        };
    },

    // 9. Xóa Phiếu Nhập (hoàn trả tồn kho)
    xoaPhieuNhap: async (soPhieuNhap) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Lấy chi tiết phiếu nhập để hoàn trả tồn kho
            const [chiTiet] = await connection.query(
                'SELECT MaMatHang, SoLuongNhap FROM CT_PHIEUNHAPHANG WHERE SoPhieuNhap = ?',
                [soPhieuNhap]
            );

            // Hoàn trả: trừ lại SoLuongHang đã cộng khi nhập
            for (let item of chiTiet) {
                // Kiểm tra tồn kho đủ để trừ không (tránh âm kho)
                const [hang] = await connection.query(
                    'SELECT SoLuongHang FROM MATHANG WHERE MaMatHang = ? FOR UPDATE',
                    [item.MaMatHang]
                );
                if (hang.length > 0 && hang[0].SoLuongHang < item.SoLuongNhap) {
                    throw new Error(`Không thể xóa! Mặt hàng (Mã ${item.MaMatHang}) đã xuất hết, tồn kho không đủ để hoàn trả.`);
                }
                await connection.query(
                    'UPDATE MATHANG SET SoLuongHang = SoLuongHang - ? WHERE MaMatHang = ?',
                    [item.SoLuongNhap, item.MaMatHang]
                );
            }

            // Xóa chi tiết rồi xóa phiếu
            await connection.query('DELETE FROM CT_PHIEUNHAPHANG WHERE SoPhieuNhap = ?', [soPhieuNhap]);
            await connection.query('DELETE FROM PHIEUNHAPHANG WHERE SoPhieuNhap = ?', [soPhieuNhap]);

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 10. Xóa Phiếu Xuất (Hoàn trả kho + Hoàn trả nợ đại lý)
    xoaPhieuXuat: async (soPhieuXuat) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Lấy thông tin phiếu xuất
            const [phieuRows] = await connection.query(
                'SELECT MaDL, ConLai FROM PHIEUXUATHANG WHERE SoPhieuXuat = ?',
                [soPhieuXuat]
            );
            if (phieuRows.length === 0) {
                throw new Error("Không tìm thấy phiếu xuất!");
            }
            const { MaDL, ConLai } = phieuRows[0];

            // Lấy chi tiết phiếu xuất
            const [chiTiet] = await connection.query(
                'SELECT MaMH, SoLuongXuat FROM CT_PHIEUXUATHANG WHERE SoPhieuXuat = ?',
                [soPhieuXuat]
            );

            // Hoàn trả tồn kho (cộng lại)
            for (let item of chiTiet) {
                await connection.query(
                    'UPDATE MATHANG SET SoLuongHang = SoLuongHang + ? WHERE MaMatHang = ?',
                    [item.SoLuongXuat, item.MaMH]
                );
            }

            // Trừ nợ đại lý (clamp ở mức >= 0)
            await connection.query(
                'UPDATE DAILY SET TienNo = GREATEST(0, TienNo - ?) WHERE MaDaiLy = ?',
                [ConLai, MaDL]
            );

            // Xóa chi tiết và phiếu
            await connection.query('DELETE FROM CT_PHIEUXUATHANG WHERE SoPhieuXuat = ?', [soPhieuXuat]);
            await connection.query('DELETE FROM PHIEUXUATHANG WHERE SoPhieuXuat = ?', [soPhieuXuat]);

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 11. Xóa Phiếu Thu (Hoàn trả lại nợ đại lý)
    xoaPhieuThu: async (soPhieuThu) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Lấy thông tin phiếu thu
            const [phieuRows] = await connection.query(
                'SELECT MaDaiLy, SoTienThu FROM PHIEUTHUTIEN WHERE SoPhieuThu = ?',
                [soPhieuThu]
            );
            if (phieuRows.length === 0) {
                throw new Error("Không tìm thấy phiếu thu!");
            }
            const { MaDaiLy, SoTienThu } = phieuRows[0];

            // Hoàn trả lại nợ đại lý (Cộng nợ lại như cũ)
            await connection.query(
                'UPDATE DAILY SET TienNo = TienNo + ? WHERE MaDaiLy = ?',
                [SoTienThu, MaDaiLy]
            );

            // Xóa phiếu thu
            await connection.query('DELETE FROM PHIEUTHUTIEN WHERE SoPhieuThu = ?', [soPhieuThu]);

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 12. Cập nhật Phiếu Xuất (NgayLap và SoTienTra)
    capNhatPhieuXuat: async (soPhieuXuat, ngayLap, soTienTra) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Lấy thông tin cũ
            const [rows] = await connection.query(
                'SELECT MaDL, TongTien, SoTienTra FROM PHIEUXUATHANG WHERE SoPhieuXuat = ?',
                [soPhieuXuat]
            );
            if (rows.length === 0) throw new Error("Không tìm thấy phiếu xuất!");

            const { MaDL, TongTien, SoTienTra: oldSoTienTra } = rows[0];

            if (soTienTra > TongTien) {
                throw new Error(`Số tiền trả (${soTienTra}) không được lớn hơn tổng tiền phiếu xuất (${TongTien})!`);
            }

            const diff = soTienTra - oldSoTienTra;

            // Lấy thông tin đại lý và hạn mức nợ
            const [dlRows] = await connection.query(
                'SELECT dl.TienNo, ldl.NoToiDa FROM DAILY dl JOIN LOAIDAILY ldl ON dl.LoaiDaily = ldl.MaLoaiDaily WHERE dl.MaDaiLy = ?',
                [MaDL]
            );
            if (dlRows.length === 0) throw new Error("Không tìm thấy đại lý!");
            const { TienNo, NoToiDa } = dlRows[0];

            const newTienNo = TienNo - diff;
            if (newTienNo < 0) {
                throw new Error("Không thể thực hiện thay đổi vì nợ đại lý sẽ bị âm!");
            }
            if (newTienNo > NoToiDa) {
                throw new Error(`Không thể giảm số tiền thanh toán vì nợ đại lý mới (${newTienNo}) vượt quá nợ tối đa cho phép (${NoToiDa})!`);
            }

            // Cập nhật phiếu xuất
            const conLai = TongTien - soTienTra;
            await connection.query(
                'UPDATE PHIEUXUATHANG SET NgayLap = ?, SoTienTra = ?, ConLai = ? WHERE SoPhieuXuat = ?',
                [ngayLap, soTienTra, conLai, soPhieuXuat]
            );

            // Cập nhật nợ đại lý
            await connection.query(
                'UPDATE DAILY SET TienNo = ? WHERE MaDaiLy = ?',
                [newTienNo, MaDL]
            );

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 13. Cập nhật Phiếu Thu (NgayThuTien và SoTienThu)
    capNhatPhieuThu: async (soPhieuThu, ngayThuTien, soTienThu) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Lấy thông tin cũ
            const [rows] = await connection.query(
                'SELECT MaDaiLy, SoTienThu FROM PHIEUTHUTIEN WHERE SoPhieuThu = ?',
                [soPhieuThu]
            );
            if (rows.length === 0) throw new Error("Không tìm thấy phiếu thu!");

            const { MaDaiLy, SoTienThu: oldSoTienThu } = rows[0];
            const diff = soTienThu - oldSoTienThu;

            // Lấy thông tin nợ đại lý
            const [dlRows] = await connection.query(
                'SELECT dl.TienNo, ldl.NoToiDa FROM DAILY dl JOIN LOAIDAILY ldl ON dl.LoaiDaily = ldl.MaLoaiDaily WHERE dl.MaDaiLy = ?',
                [MaDaiLy]
            );
            if (dlRows.length === 0) throw new Error("Không tìm thấy đại lý!");
            const { TienNo, NoToiDa } = dlRows[0];

            const newTienNo = TienNo - diff;
            if (newTienNo < 0) {
                throw new Error(`Số tiền thu mới (${soTienThu}) vượt quá số tiền nợ cũ và thanh toán của đại lý!`);
            }
            if (newTienNo > NoToiDa) {
                throw new Error(`Không thể giảm số tiền thu vì nợ đại lý mới (${newTienNo}) vượt quá nợ tối đa cho phép (${NoToiDa})!`);
            }

            // Cập nhật phiếu thu
            await connection.query(
                'UPDATE PHIEUTHUTIEN SET NgayThuTien = ?, SoTienThu = ? WHERE SoPhieuThu = ?',
                [ngayThuTien, soTienThu, soPhieuThu]
            );

            // Cập nhật nợ đại lý
            await connection.query(
                'UPDATE DAILY SET TienNo = ? WHERE MaDaiLy = ?',
                [newTienNo, MaDaiLy]
            );

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 14. Cập nhật Phiếu Nhập (NgayLapPhieu)
    capNhatPhieuNhap: async (soPhieuNhap, ngayLapPhieu) => {
        const sql = 'UPDATE PHIEUNHAPHANG SET NgayLapPhieu = ? WHERE SoPhieuNhap = ?';
        await db.query(sql, [ngayLapPhieu, soPhieuNhap]);
        return true;
    }
};

module.exports = giaoDichModel;