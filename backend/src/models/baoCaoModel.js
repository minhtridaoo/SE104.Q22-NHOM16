const db = require("../config/db");
const baoCaoModel = {
  lapBaoCaoDoanhThu: async (thang, nam) => {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [existing] = await connection.query(
        "SELECT MaBCDT FROM BCDT WHERE Thang = ? AND Nam = ?",
        [thang, nam],
      );
      if (existing.length > 0) {
        const maBCDT = existing[0].MaBCDT;
        await connection.query("DELETE FROM CT_BCDT WHERE MaBCDT = ?", [
          maBCDT,
        ]);
        await connection.query("DELETE FROM BCDT WHERE MaBCDT = ?", [maBCDT]);
      }
      const [doanhThuDaiLy] = await connection.query(
        `
                SELECT 
                    p.MaDL as MaDaiLy,
                    COUNT(*) as SoLuongPhieuXuat,
                    COALESCE(SUM(p.TongTien), 0) as TongTriGia
                FROM PHIEUXUATHANG p
                WHERE MONTH(p.NgayLap) = ? AND YEAR(p.NgayLap) = ?
                GROUP BY p.MaDL
            `,
        [thang, nam],
      );
      const tongDoanhThu = doanhThuDaiLy.reduce(
        (sum, dl) => sum + Number(dl.TongTriGia),
        0,
      );
      const [bcdt] = await connection.query(
        "INSERT INTO BCDT (Thang, Nam, TongDoanhThu) VALUES (?, ?, ?)",
        [thang, nam, tongDoanhThu],
      );
      const maBCDT = bcdt.insertId;
      for (const dl of doanhThuDaiLy) {
        const tiLe =
          tongDoanhThu > 0 ? (Number(dl.TongTriGia) / tongDoanhThu) * 100 : 0;
        await connection.query(
          "INSERT INTO CT_BCDT (MaBCDT, MaDaiLy, SoLuongPhieuXuat, TongTriGia, TiLe) VALUES (?, ?, ?, ?, ?)",
          [
            maBCDT,
            dl.MaDaiLy,
            dl.SoLuongPhieuXuat,
            Number(dl.TongTriGia),
            tiLe,
          ],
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
  lapBaoCaoCongNo: async (thang, nam) => {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query("DELETE FROM BCCN WHERE Thang = ? AND Nam = ?", [
        thang,
        nam,
      ]);
      const [daiLyList] = await connection.query(
        "SELECT MaDaiLy, TienNo FROM DAILY",
      );
      let thangTruoc = thang - 1;
      let namTruoc = nam;
      if (thangTruoc < 1) {
        thangTruoc = 12;
        namTruoc = nam - 1;
      }
      for (const dl of daiLyList) {
        const [noCuoiThangTruoc] = await connection.query(
          "SELECT NoCuoi FROM BCCN WHERE MaDaiLy = ? AND Thang = ? AND Nam = ?",
          [dl.MaDaiLy, thangTruoc, namTruoc],
        );
        let noDau = 0;
        if (noCuoiThangTruoc.length > 0) {
          noDau = Number(noCuoiThangTruoc[0].NoCuoi);
        } else {
          const [tongXuatTruoc] = await connection.query(
            `
                        SELECT COALESCE(SUM(ConLai), 0) as tong
                        FROM PHIEUXUATHANG 
                        WHERE MaDL = ? AND (YEAR(NgayLap) < ? OR (YEAR(NgayLap) = ? AND MONTH(NgayLap) < ?))
                    `,
            [dl.MaDaiLy, nam, nam, thang],
          );
          const [tongThuTruoc] = await connection.query(
            `
                        SELECT COALESCE(SUM(SoTienThu), 0) as tong
                        FROM PHIEUTHUTIEN 
                        WHERE MaDaiLy = ? AND (YEAR(NgayThuTien) < ? OR (YEAR(NgayThuTien) = ? AND MONTH(NgayThuTien) < ?))
                    `,
            [dl.MaDaiLy, nam, nam, thang],
          );
          noDau = Number(tongXuatTruoc[0].tong) - Number(tongThuTruoc[0].tong);
          if (noDau < 0) noDau = 0;
        }
        const [tongXuat] = await connection.query(
          `
                    SELECT COALESCE(SUM(ConLai), 0) as tong
                    FROM PHIEUXUATHANG 
                    WHERE MaDL = ? AND MONTH(NgayLap) = ? AND YEAR(NgayLap) = ?
                `,
          [dl.MaDaiLy, thang, nam],
        );
        const [tongThu] = await connection.query(
          `
                    SELECT COALESCE(SUM(SoTienThu), 0) as tong
                    FROM PHIEUTHUTIEN 
                    WHERE MaDaiLy = ? AND MONTH(NgayThuTien) = ? AND YEAR(NgayThuTien) = ?
                `,
          [dl.MaDaiLy, thang, nam],
        );
        const phatSinh = Number(tongXuat[0].tong) - Number(tongThu[0].tong);
        const noCuoi = noDau + phatSinh;
        await connection.query(
          "INSERT INTO BCCN (MaDaiLy, Thang, Nam, NoDau, NoCuoi, PhatSinh) VALUES (?, ?, ?, ?, ?, ?)",
          [dl.MaDaiLy, thang, nam, noDau, noCuoi, phatSinh],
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
  xemBaoCaoTonKho: async (thang, nam) => {
    const sql = `
            SELECT 
                m.MaMatHang,
                m.TenMatHang,
                d.TenDVT,
                COALESCE(TonDauNhap.TongNhap, 0) - COALESCE(TonDauXuat.TongXuat, 0) AS TonDau,
                COALESCE(NhapThang.TongNhap, 0) AS NhapTrongThang,
                COALESCE(XuatThang.TongXuat, 0) AS XuatTrongThang
            FROM MATHANG m
            LEFT JOIN DVT d ON m.MaDVT = d.MaDVT
            LEFT JOIN (
                SELECT ct.MaMatHang, SUM(ct.SoLuongNhap) as TongNhap
                FROM CT_PHIEUNHAPHANG ct
                JOIN PHIEUNHAPHANG p ON ct.SoPhieuNhap = p.SoPhieuNhap
                WHERE YEAR(p.NgayLapPhieu) < ? OR (YEAR(p.NgayLapPhieu) = ? AND MONTH(p.NgayLapPhieu) < ?)
                GROUP BY ct.MaMatHang
            ) TonDauNhap ON m.MaMatHang = TonDauNhap.MaMatHang
            LEFT JOIN (
                SELECT ctx.MaMH, SUM(ctx.SoLuongXuat) as TongXuat
                FROM CT_PHIEUXUATHANG ctx
                JOIN PHIEUXUATHANG px ON ctx.SoPhieuXuat = px.SoPhieuXuat
                WHERE YEAR(px.NgayLap) < ? OR (YEAR(px.NgayLap) = ? AND MONTH(px.NgayLap) < ?)
                GROUP BY ctx.MaMH
            ) TonDauXuat ON m.MaMatHang = TonDauXuat.MaMH
            LEFT JOIN (
                SELECT ct.MaMatHang, SUM(ct.SoLuongNhap) as TongNhap
                FROM CT_PHIEUNHAPHANG ct
                JOIN PHIEUNHAPHANG p ON ct.SoPhieuNhap = p.SoPhieuNhap
                WHERE MONTH(p.NgayLapPhieu) = ? AND YEAR(p.NgayLapPhieu) = ?
                GROUP BY ct.MaMatHang
            ) NhapThang ON m.MaMatHang = NhapThang.MaMatHang
            LEFT JOIN (
                SELECT ctx.MaMH, SUM(ctx.SoLuongXuat) as TongXuat
                FROM CT_PHIEUXUATHANG ctx
                JOIN PHIEUXUATHANG px ON ctx.SoPhieuXuat = px.SoPhieuXuat
                WHERE MONTH(px.NgayLap) = ? AND YEAR(px.NgayLap) = ?
                GROUP BY ctx.MaMH
            ) XuatThang ON m.MaMatHang = XuatThang.MaMH
            ORDER BY m.MaMatHang
        `;
    const [rows] = await db.query(sql, [
      nam,
      nam,
      thang,
      nam,
      nam,
      thang,
      thang,
      nam,
      thang,
      nam,
    ]);
    return rows.map((r) => {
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
        TonCuoi: tonDau + nhap - xuat,
      };
    });
  },
  getNhatKy: async () => {
    const sql =
      "SELECT MaLog, TenDangNhap, HanhDong, ChiTiet, ThoiGian FROM NHATKY ORDER BY ThoiGian DESC LIMIT 200";
    const [rows] = await db.query(sql);
    return rows;
  },
};
module.exports = baoCaoModel;
