const db = require('../config/db');

const getBaoCaoDoanhThu = async (thang, nam) => {
    const sql = `
        SELECT 
            d.TenDaiLy,
            COUNT(p.MaPhieuXuat) AS SoPhieuXuat,
            SUM(p.TongTien) AS TongTriGia,
            (SUM(p.TongTien) / (SELECT SUM(TongTien) FROM PHIEUXUATHANG WHERE MONTH(NgayXuat) = ? AND YEAR(NgayXuat) = ?)) * 100 AS TiLe
        FROM DAILY d
        JOIN PHIEUXUATHANG p ON d.MaDaiLy = p.MaDaiLy
        WHERE MONTH(p.NgayXuat) = ? AND YEAR(p.NgayXuat) = ?
        GROUP BY d.MaDaiLy, d.TenDaiLy
    `;
    const [rows] = await db.query(sql, [thang, nam, thang, nam]);
    return rows;
};

const getBaoCaoCongNo = async (thang, nam) => {
    const sql = `
        SELECT 
            d.TenDaiLy,
            IFNULL(cn.NoDau, 0) AS NoDau,
            IFNULL(cn.PhatSinh, 0) AS PhatSinh,
            IFNULL(cn.NoCuoi, 0) AS NoCuoi
        FROM DAILY d
        JOIN CT_BAOCAOCONGNO cn ON d.MaDaiLy = cn.MaDaiLy
        JOIN BAOCAOCONGNO b ON cn.MaBCCN = b.MaBCCN
        WHERE b.Thang = ? AND b.Nam = ?
    `;
    const [rows] = await db.query(sql, [thang, nam]);
    return rows;
};

module.exports = { getBaoCaoDoanhThu, getBaoCaoCongNo };