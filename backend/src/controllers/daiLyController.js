const daiLyModel = require('../models/daiLyModel');
const thamSoModel = require('../models/thamSoModel');
const { isValidEmail, isValidPhone, isNotEmpty } = require('../helpers/validator');
const { ghiLog } = require('../helpers/logger');

const daiLyController = {
    // 1. API: Tiếp nhận đại lý mới — POST /api/daily/them
    tiepNhanDaiLy: async (req, res) => {
        try {
            const { loaiDaily, tenDaiLy, dienThoai, diaChi, ngayTiepNhan, maQuan, email } = req.body;

            // Validate dữ liệu đầu vào
            if (!isNotEmpty(tenDaiLy) || !loaiDaily || !maQuan || !isNotEmpty(email)) {
                return res.status(400).json({ error: "Thiếu thông tin bắt buộc (Tên, Loại, Quận, Email)!" });
            }

            if (!isValidEmail(email)) {
                return res.status(400).json({ error: "Email không hợp lệ! Vui lòng kiểm tra lại." });
            }

            if (dienThoai && !isValidPhone(dienThoai)) {
                return res.status(400).json({ error: "Số điện thoại không hợp lệ! (10-15 ký tự, chỉ chứa số)" });
            }

            // Quy định 1 — Tối đa Đại lý trong Quận (LẤY TỪ DB)
            const soDaiLyHienTai = await daiLyModel.demSoDaiLyTrongQuan(maQuan);
            const soDaiLyToiDa = await thamSoModel.getGiaTriThamSo('SoDailyToiDa') || 4;

            if (soDaiLyHienTai >= soDaiLyToiDa) {
                return res.status(400).json({
                    error: `Vi phạm QĐ1: Quận này đã đạt mức tối đa ${soDaiLyToiDa} đại lý!`
                });
            }

            // Lưu xuống Database
            const result = await daiLyModel.themDaiLy({
                LoaiDaily: loaiDaily,
                TenDaiLy: tenDaiLy.trim(),
                DienThoai: dienThoai || null,
                DiaChi: diaChi || null,
                NgayTiepNhan: ngayTiepNhan,
                MaQuan: maQuan,
                Email: email.trim().toLowerCase()
            });

            await ghiLog(req.user?.username, 'Tiếp nhận đại lý', `Tiếp nhận đại lý mới: ${tenDaiLy.trim()} (Mã: ${result.insertId})`);

            return res.status(201).json({
                message: "Tuyệt vời! Đã tiếp nhận đại lý thành công!",
                idMoi: result.insertId
            });

        } catch (error) {
            console.error("Lỗi Tiếp Nhận Đại Lý:", error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: "Lỗi: Email này đã được đăng ký cho một đại lý khác!" });
            }
            return res.status(500).json({ error: "Lỗi Server Backend!" });
        }
    },

    // 2. API: Lấy danh sách đại lý — GET /api/daily/danhsach
    traCuuDaiLy: async (req, res) => {
        try {
            const danhSach = await daiLyModel.getDanhSachDaiLy();
            return res.status(200).json({
                message: "Lấy danh sách thành công!",
                soLuong: danhSach.length,
                data: danhSach
            });
        } catch (error) {
            console.error("Lỗi Tra cứu Đại lý:", error);
            return res.status(500).json({ error: "Lỗi móc dữ liệu từ Database!" });
        }
    },

    // 3. API: Lấy chi tiết 1 đại lý — GET /api/daily/:id
    chiTietDaiLy: async (req, res) => {
        try {
            const { id } = req.params;
            const daiLy = await daiLyModel.timDaiLyTheoId(id);
            if (!daiLy) {
                return res.status(404).json({ error: "Không tìm thấy đại lý này!" });
            }
            return res.status(200).json(daiLy);
        } catch (error) {
            console.error("Lỗi chi tiết Đại lý:", error);
            return res.status(500).json({ error: "Lỗi Server!" });
        }
    },

    // 4. API: Cập nhật đại lý — PUT /api/daily/capnhat/:id
    capNhatDaiLy: async (req, res) => {
        try {
            const { id } = req.params;
            const { loaiDaily, tenDaiLy, dienThoai, diaChi, maQuan, email } = req.body;

            if (!isNotEmpty(tenDaiLy) || !loaiDaily || !maQuan || !isNotEmpty(email)) {
                return res.status(400).json({ error: "Thiếu thông tin bắt buộc!" });
            }

            if (!isValidEmail(email)) {
                return res.status(400).json({ error: "Email không hợp lệ!" });
            }

            if (dienThoai && !isValidPhone(dienThoai)) {
                return res.status(400).json({ error: "Số điện thoại không hợp lệ!" });
            }

            // Kiểm tra đại lý tồn tại
            const existing = await daiLyModel.timDaiLyTheoId(id);
            if (!existing) {
                return res.status(404).json({ error: "Không tìm thấy đại lý này!" });
            }

            // Nếu đổi quận, kiểm tra QĐ1
            if (Number(maQuan) !== existing.MaQuan) {
                const soDaiLyHienTai = await daiLyModel.demSoDaiLyTrongQuan(maQuan);
                const soDaiLyToiDa = await thamSoModel.getGiaTriThamSo('SoDailyToiDa') || 4;
                if (soDaiLyHienTai >= soDaiLyToiDa) {
                    return res.status(400).json({
                        error: `Vi phạm QĐ1: Quận mới đã đạt mức tối đa ${soDaiLyToiDa} đại lý!`
                    });
                }
            }

            await daiLyModel.capNhatDaiLy(id, {
                LoaiDaily: loaiDaily,
                TenDaiLy: tenDaiLy.trim(),
                DienThoai: dienThoai || null,
                DiaChi: diaChi || null,
                MaQuan: maQuan,
                Email: email.trim().toLowerCase()
            });

            await ghiLog(req.user?.username, 'Cập nhật đại lý', `Cập nhật thông tin đại lý: ${tenDaiLy.trim()} (Mã: ${id})`);

            return res.status(200).json({ message: "Cập nhật đại lý thành công!" });
        } catch (error) {
            console.error("Lỗi cập nhật Đại lý:", error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: "Email đã được sử dụng bởi đại lý khác!" });
            }
            return res.status(500).json({ error: "Lỗi Server!" });
        }
    },

    // 5. API: Xóa đại lý — DELETE /api/daily/xoa/:id
    xoaDaiLy: async (req, res) => {
        try {
            const { id } = req.params;
            const existing = await daiLyModel.timDaiLyTheoId(id);
            if (!existing) {
                return res.status(404).json({ error: "Không tìm thấy đại lý này!" });
            }

            await daiLyModel.xoaDaiLy(id);
            await ghiLog(req.user?.username, 'Xóa đại lý', `Xóa đại lý (Mã: ${id}, Tên: ${existing.TenDaiLy})`);
            return res.status(200).json({ message: "Xóa đại lý thành công!" });
        } catch (error) {
            console.error("Lỗi xóa Đại lý:", error);
            if (error.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(400).json({
                    error: "Không thể xóa! Đại lý này đang có phiếu xuất hoặc phiếu thu."
                });
            }
            return res.status(500).json({ error: "Lỗi Server!" });
        }
    }
};

module.exports = daiLyController;