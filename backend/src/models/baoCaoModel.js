// File: src/models/baoCaoModel.js — Model xử lý Báo Cáo (Doanh Thu + Công Nợ)
const db = require('../config/db');

const baoCaoModel = {
    // ==================== BÁO CÁO DOANH THU ====================

    // 1. Lập báo cáo doanh thu theo tháng/năm
    //    - Tính tổng phiếu xuất + tổng giá trị cho mỗi đại lý trong tháng
    //    - Lưu vào bảng BCDT và CT_BCDT
    lapBaoCaoDoanhThu: async (thang, nam) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Xóa báo cáo cũ nếu đã tồn tại cho tháng/năm này
            const [existing] = await connection.query(
                'SELECT MaBCDT FROM BCDT WHERE Thang = ? AND Nam = ?', [thang, nam]
            );
            if (existing.length > 0) {
                const maBCDT = existing[0].MaBCDT;
                await connection.query('DELETE FROM CT_BCDT WHERE MaBCDT = ?', [maBCDT]);
                await connection.query('DELETE FROM BCDT WHERE MaBCDT = ?', [maBCDT]);
            }

            // Tính doanh thu từng đại lý trong tháng
            const [doanhThuDaiLy] = await connection.query(`
                SELECT 
                    p.MaDL as MaDaiLy,
                    COUNT(*) as SoLuongPhieuXuat,
                    COALESCE(SUM(p.TongTien), 0) as TongTriGia
                FROM PHIEUXUATHANG p
                WHERE MONTH(p.NgayLap) = ? AND YEAR(p.NgayLap) = ?
                GROUP BY p.MaDL
            `, [thang, nam]);

            // Tính tổng doanh thu toàn bộ
            const tongDoanhThu = doanhThuDaiLy.reduce((sum, dl) => sum + Number(dl.TongTriGia), 0);

            // Tạo báo cáo cha
            const [bcdt] = await connection.query(
                'INSERT INTO BCDT (Thang, Nam, TongDoanhThu) VALUES (?, ?, ?)',
                [thang, nam, tongDoanhThu]
            );
            const maBCDT = bcdt.insertId;

            // Tạo chi tiết báo cáo cho mỗi đại lý
            for (const dl of doanhThuDaiLy) {
                const tiLe = tongDoanhThu > 0 ? (Number(dl.TongTriGia) / tongDoanhThu * 100) : 0;
                await connection.query(
                    'INSERT INTO CT_BCDT (MaBCDT, MaDaiLy, SoLuongPhieuXuat, TongTriGia, TiLe) VALUES (?, ?, ?, ?, ?)',
                    [maBCDT, dl.MaDaiLy, dl.SoLuongPhieuXuat, Number(dl.TongTriGia), tiLe]
                );
            }

            await connection.commit();
            return { maBCDT, tongDoanhThu, soLuongDaiLy: doanhThuDaiLy.length };

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 2. Xem báo cáo doanh thu đã lập
    xemBaoCaoDoanhThu: async (thang, nam) => {
        const sql = `
            SELECT 
                ct.MaDaiLy,
                dl.TenDaiLy,
                ct.SoLuongPhieuXuat,
                ct.TongTriGia,
                ct.TiLe
            FROM BCDT bc
            JOIN CT_BCDT ct ON bc.MaBCDT = ct.MaBCDT
            JOIN DAILY dl ON ct.MaDaiLy = dl.MaDaiLy
            WHERE bc.Thang = ? AND bc.Nam = ?
            ORDER BY ct.TongTriGia DESC
        `;
        const [rows] = await db.query(sql, [thang, nam]);
        return rows;
    },

    // ==================== BÁO CÁO CÔNG NỢ ====================

    // 3. Lập báo cáo công nợ theo tháng/năm
    //    - NoDau: Nợ đầu kỳ (= NoCuoi tháng trước, hoặc TienNo hiện tại nếu tháng đầu)
    //    - PhatSinh: Tổng ConLai từ phiếu xuất - Tổng tiền thu trong tháng
    //    - NoCuoi: NoDau + PhatSinh
    lapBaoCaoCongNo: async (thang, nam) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Xóa báo cáo cũ nếu đã tồn tại
            await connection.query(
                'DELETE FROM BCCN WHERE Thang = ? AND Nam = ?', [thang, nam]
            );

            // Lấy tất cả đại lý
            const [daiLyList] = await connection.query('SELECT MaDaiLy, TienNo FROM DAILY');

            // Tính tháng trước
            let thangTruoc = thang - 1;
            let namTruoc = nam;
            if (thangTruoc < 1) {
                thangTruoc = 12;
                namTruoc = nam - 1;
            }

            for (const dl of daiLyList) {
                // Nợ đầu kỳ = NoCuoi tháng trước (nếu có)
                const [noCuoiThangTruoc] = await connection.query(
                    'SELECT NoCuoi FROM BCCN WHERE MaDaiLy = ? AND Thang = ? AND Nam = ?',
                    [dl.MaDaiLy, thangTruoc, namTruoc]
                );
                
                let noDau = 0;
                if (noCuoiThangTruoc.length > 0) {
                    noDau = Number(noCuoiThangTruoc[0].NoCuoi);
                } else {
                    // Nếu không có báo cáo tháng trước, tính từ phiếu xuất và phiếu thu trước đó
                    // Hoặc dùng TienNo hiện tại trừ đi phát sinh tháng này
                    // Đơn giản: lấy tổng nợ phát sinh trước tháng này
                    const [tongXuatTruoc] = await connection.query(`
                        SELECT COALESCE(SUM(ConLai), 0) as tong
                        FROM PHIEUXUATHANG 
                        WHERE MaDL = ? AND (YEAR(NgayLap) < ? OR (YEAR(NgayLap) = ? AND MONTH(NgayLap) < ?))
                    `, [dl.MaDaiLy, nam, nam, thang]);
                    
                    const [tongThuTruoc] = await connection.query(`
                        SELECT COALESCE(SUM(SoTienThu), 0) as tong
                        FROM PHIEUTHUTIEN 
                        WHERE MaDaiLy = ? AND (YEAR(NgayThuTien) < ? OR (YEAR(NgayThuTien) = ? AND MONTH(NgayThuTien) < ?))
                    `, [dl.MaDaiLy, nam, nam, thang]);
                    
                    noDau = Number(tongXuatTruoc[0].tong) - Number(tongThuTruoc[0].tong);
                    if (noDau < 0) noDau = 0;
                }

                // Phát sinh trong tháng = Nợ từ phiếu xuất - Tiền thu trong tháng
                const [tongXuat] = await connection.query(`
                    SELECT COALESCE(SUM(ConLai), 0) as tong
                    FROM PHIEUXUATHANG 
                    WHERE MaDL = ? AND MONTH(NgayLap) = ? AND YEAR(NgayLap) = ?
                `, [dl.MaDaiLy, thang, nam]);

                const [tongThu] = await connection.query(`
                    SELECT COALESCE(SUM(SoTienThu), 0) as tong
                    FROM PHIEUTHUTIEN 
                    WHERE MaDaiLy = ? AND MONTH(NgayThuTien) = ? AND YEAR(NgayThuTien) = ?
                `, [dl.MaDaiLy, thang, nam]);

                const phatSinh = Number(tongXuat[0].tong) - Number(tongThu[0].tong);
                const noCuoi = noDau + phatSinh;

                // Lưu vào bảng BCCN
                await connection.query(
                    'INSERT INTO BCCN (MaDaiLy, Thang, Nam, NoDau, NoCuoi, PhatSinh) VALUES (?, ?, ?, ?, ?, ?)',
                    [dl.MaDaiLy, thang, nam, noDau, noCuoi, phatSinh]
                );
            }

            await connection.commit();
            return { soLuongDaiLy: daiLyList.length };

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    // 4. Xem báo cáo công nợ đã lập
    xemBaoCaoCongNo: async (thang, nam) => {
        const sql = `
            SELECT 
                bc.MaDaiLy,
                dl.TenDaiLy,
                bc.NoDau,
                bc.PhatSinh,
                bc.NoCuoi
            FROM BCCN bc
            JOIN DAILY dl ON bc.MaDaiLy = dl.MaDaiLy
            WHERE bc.Thang = ? AND bc.Nam = ?
            ORDER BY bc.NoCuoi DESC
        `;
        const [rows] = await db.query(sql, [thang, nam]);
        return rows;
    },

    // 5. Báo cáo tồn kho
    xemBaoCaoTonKho: async (thang, nam) => {
        const sql = `
            SELECT 
                m.MaMatHang,
                m.TenMatHang,
                d.TenDVT,
                -- Tổng nhập trước tháng này
                (SELECT COALESCE(SUM(ct.SoLuongNhap), 0) 
                 FROM CT_PHIEUNHAPHANG ct
                 JOIN PHIEUNHAPHANG p ON ct.SoPhieuNhap = p.SoPhieuNhap
                 WHERE ct.MaMatHang = m.MaMatHang 
                   AND (YEAR(p.NgayLapPhieu) < ? OR (YEAR(p.NgayLapPhieu) = ? AND MONTH(p.NgayLapPhieu) < ?))
                ) - 
                -- Tổng xuất trước tháng này
                (SELECT COALESCE(SUM(ctx.SoLuongXuat), 0) 
                 FROM CT_PHIEUXUATHANG ctx
                 JOIN PHIEUXUATHANG px ON ctx.SoPhieuXuat = px.SoPhieuXuat
                 WHERE ctx.MaMH = m.MaMatHang 
                   AND (YEAR(px.NgayLap) < ? OR (YEAR(px.NgayLap) = ? AND MONTH(px.NgayLap) < ?))
                ) AS TonDau,
                
                -- Tổng nhập trong tháng này
                (SELECT COALESCE(SUM(ct.SoLuongNhap), 0) 
                 FROM CT_PHIEUNHAPHANG ct
                 JOIN PHIEUNHAPHANG p ON ct.SoPhieuNhap = p.SoPhieuNhap
                 WHERE ct.MaMatHang = m.MaMatHang 
                   AND MONTH(p.NgayLapPhieu) = ? AND YEAR(p.NgayLapPhieu) = ?
                ) AS NhapTrongThang,

                -- Tổng xuất trong tháng này
                (SELECT COALESCE(SUM(ctx.SoLuongXuat), 0) 
                 FROM CT_PHIEUXUATHANG ctx
                 JOIN PHIEUXUATHANG px ON ctx.SoPhieuXuat = px.SoPhieuXuat
                 WHERE ctx.MaMH = m.MaMatHang 
                   AND MONTH(px.NgayLap) = ? AND YEAR(px.NgayLap) = ?
                ) AS XuatTrongThang
            FROM MATHANG m
            LEFT JOIN DVT d ON m.MaDVT = d.MaDVT
            ORDER BY m.MaMatHang
        `;
        const [rows] = await db.query(sql, [
            nam, nam, thang, // For TonDau imports
            nam, nam, thang, // For TonDau exports
            thang, nam,      // For NhapTrongThang
            thang, nam       // For XuatTrongThang
        ]);
        
        return rows.map(r => {
            const tonDau = Number(r.TonDau) < 0 ? 0 : Number(r.TonDau);
            const nhap = Number(r.NhapTrongThang);
            const xuat = Number(r.XuatTrongThang);
            return {
                MaMatHang: r.MaMatHang,
                TenMatHang: r.TenMatHang,
                TenDVT: r.TenDVT,
                TonDau: tonDau,
                NhapTrongThang: nhap,
                XuatTrongThang: xuat,
                TonCuoi: tonDau + nhap - xuat
            };
        });
    },

    // 6. Lấy nhật ký hoạt động
    getNhatKy: async () => {
        const sql = 'SELECT MaLog, TenDangNhap, HanhDong, ChiTiet, ThoiGian FROM NHATKY ORDER BY ThoiGian DESC LIMIT 200';
        const [rows] = await db.query(sql);
        return rows;
    }
};

module.exports = baoCaoModel;
