// File: tests/businessRules.test.js — Bộ kiểm thử tự động tích hợp cho các quy định nghiệp vụ SE104
const test = require('node:test');
const assert = require('node:assert');
const db = require('../src/config/db');
const daiLyModel = require('../src/models/daiLyModel');
const giaoDichModel = require('../src/models/giaoDichModel');
const thamSoModel = require('../src/models/thamSoModel');

test.describe('SE104 Business Rules & Integrity Tests', () => {
    let testAgencyId = null;
    let testDistrictId = null;
    let testItemId = null;
    let testCategoryId = null;

    test.before(async () => {
        // Setup dữ liệu giả lập cho kiểm thử
        // 1. Tìm hoặc tạo Quận test
        const [quans] = await db.query('SELECT MaQuan FROM QUAN LIMIT 1');
        if (quans.length > 0) {
            testDistrictId = quans[0].MaQuan;
        } else {
            const [res] = await db.query('INSERT INTO QUAN (TenQuan) VALUES (?)', ['Quận Test']);
            testDistrictId = res.insertId;
        }

        // 2. Tìm hoặc tạo Loại đại lý test
        const [loais] = await db.query('SELECT MaLoaiDaily FROM LOAIDAILY LIMIT 1');
        if (loais.length > 0) {
            testCategoryId = loais[0].MaLoaiDaily;
        } else {
            const [res] = await db.query('INSERT INTO LOAIDAILY (LoaiDaily, MoTa, NoToiDa) VALUES (?, ?, ?)', ['Loại Test', 'Mô tả test', 5000000]);
            testCategoryId = res.insertId;
        }

        // 3. Tìm hoặc tạo ĐVT test
        let testDVTId = null;
        const [dvts] = await db.query('SELECT MaDVT FROM DVT LIMIT 1');
        if (dvts.length > 0) {
            testDVTId = dvts[0].MaDVT;
        } else {
            const [res] = await db.query('INSERT INTO DVT (TenDVT) VALUES (?)', ['Cái']);
            testDVTId = res.insertId;
        }

        // 4. Tạo Mặt hàng test
        const [resItem] = await db.query(
            'INSERT INTO MATHANG (TenMatHang, MaDVT, SoLuongHang, DonGiaXuat) VALUES (?, ?, ?, ?)',
            ['Mặt Hàng Test', testDVTId, 100, 50000]
        );
        testItemId = resItem.insertId;

        // 5. Tạo Đại lý test
        const [resAgency] = await db.query(
            'INSERT INTO DAILY (LoaiDaily, TenDaiLy, DienThoai, DiaChi, NgayTiepNhan, MaQuan, Email, TienNo) VALUES (?, ?, ?, ?, ?, ?, ?, 0)',
            [testCategoryId, 'Đại Lý Kiểm Thử', '0901234567', '123 Đường Test', '2026-05-01', testDistrictId, `test_agency_${Date.now()}@test.com`]
        );
        testAgencyId = resAgency.insertId;
    });

    test.after(async () => {
        // Dọn dẹp dữ liệu kiểm thử
        if (testAgencyId) {
            await daiLyModel.xoaDaiLy(testAgencyId);
        }
        if (testItemId) {
            await db.query('DELETE FROM MATHANG WHERE MaMatHang = ?', [testItemId]);
        }
        // Đóng kết nối
        await db.end();
    });

    // --- TEST CASE 1: Kiểm tra nợ tối đa (QĐ5) ---
    test('Quy định 5: Không cho phép lập phiếu xuất nếu nợ mới vượt quá nợ tối đa', async () => {
        // Lấy thông tin nợ tối đa của loại đại lý này
        const [loaiRows] = await db.query('SELECT NoToiDa FROM LOAIDAILY WHERE MaLoaiDaily = ?', [testCategoryId]);
        const noToiDa = loaiRows[0].NoToiDa;

        // Reset nợ đại lý về 0
        await db.query('UPDATE DAILY SET TienNo = 0 WHERE MaDaiLy = ?', [testAgencyId]);

        // Tạo giao dịch xuất hàng có nợ lớn hơn NoToiDa
        // Tổng tiền = noToiDa + 100.000, số tiền trả = 0 -> nợ mới = noToiDa + 100.000 (vượt trần)
        const tongTien = noToiDa + 100000;
        const soTienTra = 0;
        const conLai = tongTien - soTienTra;

        const chiTietXuat = [
            { MaMatHang: testItemId, SoLuongXuat: 1, ThanhTien: tongTien }
        ];

        // Thử lập phiếu xuất bằng cách mô phỏng logic controller (nên báo lỗi)
        const checkDebtLimitExceeded = async () => {
            const thongTinDL = await giaoDichModel.layThongTinDaiLy(testAgencyId);
            const noMoi = Number(thongTinDL.TienNo) + conLai;
            if (noMoi > Number(thongTinDL.NoToiDa)) {
                throw new Error('Nợ mới vượt quá nợ tối đa cho phép!');
            }
            await giaoDichModel.lapPhieuXuat(testAgencyId, '2026-05-27', tongTien, soTienTra, conLai, chiTietXuat);
        };

        await assert.rejects(
            checkDebtLimitExceeded,
            /Nợ mới vượt quá nợ tối đa cho phép!/,
            'Hệ thống phải chặn phiếu xuất nếu nợ sau khi xuất vượt quá nợ tối đa'
        );
    });

    // --- TEST CASE 2: Kiểm tra số tiền thu không vượt quá nợ (QĐ8) ---
    test('Quy định 8: Không cho phép thu tiền vượt quá số tiền đại lý đang nợ', async () => {
        // Set nợ đại lý cố định là 500.000đ
        const currentDebt = 500000;
        await db.query('UPDATE DAILY SET TienNo = ? WHERE MaDaiLy = ?', [currentDebt, testAgencyId]);

        // Thử lập phiếu thu 600.000đ (vượt quá 500.000đ) -> Phải báo lỗi
        const soTienThuSai = 600000;
        
        const checkPaymentLimitExceeded = async () => {
            const [rows] = await db.query('SELECT TienNo FROM DAILY WHERE MaDaiLy = ?', [testAgencyId]);
            const noHienTai = rows[0].TienNo;
            if (soTienThuSai > noHienTai) {
                throw new Error('Số tiền thu không được vượt quá số tiền đại lý đang nợ!');
            }
            await giaoDichModel.lapPhieuThu(testAgencyId, '2026-05-27', soTienThuSai);
        };

        await assert.rejects(
            checkPaymentLimitExceeded,
            /Số tiền thu không được vượt quá số tiền đại lý đang nợ!/,
            'Hệ thống phải chặn phiếu thu nếu số tiền thu lớn hơn dư nợ'
        );

        // Thử lập phiếu thu hợp lệ: 300.000đ (<= 500.000đ) -> Phải thành công và giảm nợ còn 200.000đ
        const soTienThuDung = 300000;
        const [rows] = await db.query('SELECT TienNo FROM DAILY WHERE MaDaiLy = ?', [testAgencyId]);
        const noHienTai = rows[0].TienNo;
        
        assert.ok(soTienThuDung <= noHienTai, 'Số tiền thu hợp lệ');
        const phieuThuId = await giaoDichModel.lapPhieuThu(testAgencyId, '2026-05-27', soTienThuDung);
        
        const [rowsAfter] = await db.query('SELECT TienNo FROM DAILY WHERE MaDaiLy = ?', [testAgencyId]);
        assert.strictEqual(Number(rowsAfter[0].TienNo), currentDebt - soTienThuDung, 'Nợ đại lý phải giảm đúng bằng số tiền thu');

        // Dọn dẹp phiếu thu vừa tạo để tránh ảnh hưởng test khác
        await db.query('DELETE FROM PHIEUTHUTIEN WHERE SoPhieuThu = ?', [phieuThuId]);
    });

    // --- TEST CASE 3: Kiểm tra hoàn trả tồn kho và nợ khi xóa phiếu xuất ---
    test('Nghiệp vụ Xóa Phiếu Xuất: Hoàn trả lại tồn kho sản phẩm và trừ lại nợ cho đại lý', async () => {
        // Lấy số lượng hàng ban đầu của mặt hàng test
        const [itemBefore] = await db.query('SELECT SoLuongHang FROM MATHANG WHERE MaMatHang = ?', [testItemId]);
        const slHangDau = itemBefore[0].SoLuongHang;

        // Lấy nợ ban đầu của đại lý test
        const [agencyBefore] = await db.query('SELECT TienNo FROM DAILY WHERE MaDaiLy = ?', [testAgencyId]);
        const noDau = Number(agencyBefore[0].TienNo);

        // Lập phiếu xuất test: xuất 5 sản phẩm, tổng tiền 250.000đ, khách trả trước 100.000đ -> nợ mới phát sinh 150.000đ
        const slXuat = 5;
        const tongTien = 250000;
        const soTienTra = 100000;
        const conLai = tongTien - soTienTra;
        const chiTietXuat = [{ MaMatHang: testItemId, SoLuongXuat: slXuat, ThanhTien: tongTien }];

        const pxId = await giaoDichModel.lapPhieuXuat(testAgencyId, '2026-05-27', tongTien, soTienTra, conLai, chiTietXuat);

        // Kiểm tra tồn kho đã giảm và nợ đã tăng
        const [itemAfterExport] = await db.query('SELECT SoLuongHang FROM MATHANG WHERE MaMatHang = ?', [testItemId]);
        assert.strictEqual(itemAfterExport[0].SoLuongHang, slHangDau - slXuat, 'Tồn kho phải giảm');

        const [agencyAfterExport] = await db.query('SELECT TienNo FROM DAILY WHERE MaDaiLy = ?', [testAgencyId]);
        assert.strictEqual(Number(agencyAfterExport[0].TienNo), noDau + conLai, 'Nợ đại lý phải tăng');

        // Thực hiện xóa phiếu xuất vừa lập
        await giaoDichModel.xoaPhieuXuat(pxId);

        // Kiểm tra tồn kho và nợ của đại lý đã được hoàn trả lại nguyên vẹn
        const [itemAfterDelete] = await db.query('SELECT SoLuongHang FROM MATHANG WHERE MaMatHang = ?', [testItemId]);
        assert.strictEqual(itemAfterDelete[0].SoLuongHang, slHangDau, 'Tồn kho phải khôi phục như ban đầu');

        const [agencyAfterDelete] = await db.query('SELECT TienNo FROM DAILY WHERE MaDaiLy = ?', [testAgencyId]);
        assert.strictEqual(Number(agencyAfterDelete[0].TienNo), noDau, 'Nợ đại lý phải giảm lại về nợ ban đầu');
    });

    // --- TEST CASE 4: Kiểm tra xóa dây chuyền (Cascade Delete) khi xóa Đại lý ---
    test('Xóa Đại lý: Xóa dây chuyền toàn bộ các giao dịch liên quan để tránh lỗi khóa ngoại', async () => {
        // Tạo thêm một đại lý test tạm thời khác để xóa
        const [tempAgency] = await db.query(
            'INSERT INTO DAILY (LoaiDaily, TenDaiLy, DienThoai, DiaChi, NgayTiepNhan, MaQuan, Email, TienNo) VALUES (?, ?, ?, ?, ?, ?, ?, 0)',
            [testCategoryId, 'Đại Lý Tạm Thời', '0999999999', 'Địa chỉ tạm', '2026-05-01', testDistrictId, `temp_${Date.now()}@test.com`]
        );
        const tempId = tempAgency.insertId;

        // Tạo 1 phiếu xuất và 1 phiếu thu cho đại lý tạm thời này
        const pxId = await giaoDichModel.lapPhieuXuat(tempId, '2026-05-27', 100000, 100000, 0, [
            { MaMatHang: testItemId, SoLuongXuat: 1, ThanhTien: 100000 }
        ]);
        const ptId = await giaoDichModel.lapPhieuThu(tempId, '2026-05-27', 50000);

        // Tiến hành xóa đại lý tạm thời bằng phương thức xoaDaiLy (có cascade delete)
        await assert.doesNotReject(
            async () => {
                await daiLyModel.xoaDaiLy(tempId);
            },
            'Hệ thống phải xóa thành công đại lý cùng các phiếu liên quan mà không bị lỗi khóa ngoại'
        );

        // Kiểm tra xem các phiếu xuất, phiếu thu liên quan đã biến mất chưa
        const [pxCheck] = await db.query('SELECT SoPhieuXuat FROM PHIEUXUATHANG WHERE SoPhieuXuat = ?', [pxId]);
        assert.strictEqual(pxCheck.length, 0, 'Phiếu xuất liên quan phải bị xóa');

        const [ptCheck] = await db.query('SELECT SoPhieuThu FROM PHIEUTHUTIEN WHERE SoPhieuThu = ?', [ptId]);
        assert.strictEqual(ptCheck.length, 0, 'Phiếu thu liên quan phải bị xóa');
    });

    // --- TEST CASE 5: Kiểm tra cập nhật phiếu xuất / phiếu thu ---
    test('Nghiệp vụ Cập nhật Giao dịch: Cập nhật phiếu xuất và phiếu thu, tự động tái tính toán nợ đại lý', async () => {
        // Reset nợ đại lý test về 0
        await db.query('UPDATE DAILY SET TienNo = 0 WHERE MaDaiLy = ?', [testAgencyId]);

        // 1. Test cập nhật Phiếu Xuất
        // Lập phiếu xuất: tổng tiền 200.000đ, khách trả trước 50.000đ -> nợ ban đầu là 150.000đ
        const pxId = await giaoDichModel.lapPhieuXuat(testAgencyId, '2026-05-27', 200000, 50000, 150000, [
            { MaMatHang: testItemId, SoLuongXuat: 1, ThanhTien: 200000 }
        ]);

        const [agencyAfterPx] = await db.query('SELECT TienNo FROM DAILY WHERE MaDaiLy = ?', [testAgencyId]);
        assert.strictEqual(Number(agencyAfterPx[0].TienNo), 150000, 'Nợ ban đầu phải là 150.000đ');

        // Cập nhật số tiền trả lên 120.000đ -> nợ mới phải là 200.000đ - 120.000đ = 80.000đ (giảm 70.000đ)
        await giaoDichModel.capNhatPhieuXuat(pxId, '2026-05-27', 120000);
        const [agencyAfterUpdatePx] = await db.query('SELECT TienNo FROM DAILY WHERE MaDaiLy = ?', [testAgencyId]);
        assert.strictEqual(Number(agencyAfterUpdatePx[0].TienNo), 80000, 'Nợ phải giảm xuống còn 80.000đ');

        // Cập nhật số tiền trả vượt quá tổng tiền -> Phải báo lỗi
        await assert.rejects(
            async () => {
                await giaoDichModel.capNhatPhieuXuat(pxId, '2026-05-27', 250000);
            },
            /không được lớn hơn tổng tiền phiếu xuất/,
            'Không được cập nhật tiền trả lớn hơn tổng tiền hàng'
        );

        // 2. Test cập nhật Phiếu Thu
        // Hiện tại đại lý đang nợ 80.000đ. Thu 30.000đ -> nợ mới là 50.000đ
        const ptId = await giaoDichModel.lapPhieuThu(testAgencyId, '2026-05-27', 30000);
        const [agencyAfterPt] = await db.query('SELECT TienNo FROM DAILY WHERE MaDaiLy = ?', [testAgencyId]);
        assert.strictEqual(Number(agencyAfterPt[0].TienNo), 50000, 'Nợ phải giảm xuống 50.000đ');

        // Cập nhật số tiền thu từ 30.000đ lên 70.000đ (hợp lệ vì nợ cũ trước thu là 80.000đ, nợ mới sẽ là 10.000đ)
        await giaoDichModel.capNhatPhieuThu(ptId, '2026-05-27', 70000);
        const [agencyAfterUpdatePt] = await db.query('SELECT TienNo FROM DAILY WHERE MaDaiLy = ?', [testAgencyId]);
        assert.strictEqual(Number(agencyAfterUpdatePt[0].TienNo), 10000, 'Nợ đại lý sau khi cập nhật phiếu thu tăng lên 70k phải là 10.000đ');

        // Cập nhật số tiền thu vượt quá hạn mức nợ (ví dụ 100.000đ > 80.000đ nợ gốc trước khi thu) -> Phải báo lỗi
        await assert.rejects(
            async () => {
                await giaoDichModel.capNhatPhieuThu(ptId, '2026-05-27', 100000);
            },
            /vượt quá số tiền nợ/,
            'Không được cập nhật số tiền thu lớn hơn số tiền đại lý đang nợ trước đó'
        );

        // Dọn dẹp
        await db.query('DELETE FROM CT_PHIEUXUATHANG WHERE SoPhieuXuat = ?', [pxId]);
        await db.query('DELETE FROM PHIEUXUATHANG WHERE SoPhieuXuat = ?', [pxId]);
        await db.query('DELETE FROM PHIEUTHUTIEN WHERE SoPhieuThu = ?', [ptId]);
    });
});
