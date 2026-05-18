const jwt = require('jsonwebtoken');
require('dotenv').config();

const SECRET = process.env.JWT_SECRET || 'se104-nhom16-secret-key-2024';

const authMiddleware = {
    // 1. Bảo vệ vòng ngoài: Kiểm tra JWT Token (đã đăng nhập chưa?)
    kiemTraDangNhap: (req, res, next) => {
        const authHeader = req.headers.authorization; // "Bearer <token>"

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                error: "⛔ Chặn đứng! Bạn chưa đăng nhập, không có quyền sử dụng chức năng này!" 
            });
        }

        const token = authHeader.split(' ')[1];

        try {
            // Giải mã token → lấy ra { id, quyen }
            const decoded = jwt.verify(token, SECRET);
            req.user = decoded; // Gắn thông tin user vào request
            next();
        } catch (err) {
            return res.status(401).json({ 
                error: "⛔ Token hết hạn hoặc không hợp lệ! Vui lòng đăng nhập lại." 
            });
        }
    },

    // 2. Bảo vệ vòng trong (VIP): Kiểm tra xem có phải là Sếp (ADMIN) không?
    kiemTraAdmin: (req, res, next) => {
        // Lấy quyền từ token đã giải mã (không phải từ header client gửi nữa)
        if (!req.user || req.user.quyen !== 'ADMIN') {
            return res.status(403).json({ 
                error: "⛔ Cảnh báo! Chỉ có Quản trị viên (ADMIN) mới được phép thay đổi quy định!" 
            });
        }
        
        next();
    }
};

module.exports = authMiddleware;