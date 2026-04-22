const db = require('../config/db');

const getBaoCaoDoanhThu = async (thang, nam) => {
    const sql = `
        SELECT 
            dl.MaDL, 
            dl.TenDL, 
            COUNT(px.SoPhieuXuat) AS SoPhieuXuat, 
            SUM(px.TongTien) AS TongGiaTri, 
            (SUM(px.TongTien) / (SELECT SUM(TongTien) FROM PHIEUXUATHANG WHERE MONTH(NgayLap) = ? AND YEAR(NgayLap) = ?)) * 100 AS TyLe
        FROM DAILY dl
        JOIN PHIEUXUATHANG px ON dl.MaDL = px.MaDL
        WHERE MONTH(px.NgayLap) = ? AND YEAR(px.NgayLap) = ?
        GROUP BY dl.MaDL, dl.TenDL
    `;
    const [rows] = await db.query(sql, [thang, nam, thang, nam]);
    return rows;
};

const getBaoCaoCongNo = async (thang, nam) => {
    const sql = `
        SELECT 
            dl.MaDL, 
            dl.TenDL, 
            IFNULL(phat_sinh.PhatSinh, 0) AS PhatSinh,
            IFNULL(thu.TienThu, 0) AS TienThu
        FROM DAILY dl
        LEFT JOIN (SELECT MaDL, SUM(TongTien) as PhatSinh FROM PHIEUXUATHANG WHERE MONTH(NgayLap) = ? AND YEAR(NgayLap) = ? GROUP BY MaDL) phat_sinh ON dl.MaDL = phat_sinh.MaDL
        LEFT JOIN (SELECT MaDaily, SUM(SoTienThu) as TienThu FROM PHIEUTHUTIEN WHERE MONTH(NgayThuTien) = ? AND YEAR(NgayThuTien) = ? GROUP BY MaDaily) thu ON dl.MaDL = thu.MaDaily
    `;
    const [rows] = await db.query(sql, [thang, nam, thang, nam]);
    return rows;
};

module.exports = { getBaoCaoDoanhThu, getBaoCaoCongNo };