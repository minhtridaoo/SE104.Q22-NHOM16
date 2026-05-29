const jwt = require("jsonwebtoken");
require("dotenv").config();
const SECRET = process.env.JWT_SECRET || "se104-nhom16-secret-key-2024";
const authMiddleware = {
  kiemTraDangNhap: (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error:
          "⛔ Chặn đứng! Bạn chưa đăng nhập, không có quyền sử dụng chức năng này!",
      });
    }
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({
        error: "⛔ Token hết hạn hoặc không hợp lệ! Vui lòng đăng nhập lại.",
      });
    }
  },
  kiemTraAdmin: (req, res, next) => {
    if (!req.user || req.user.quyen !== "ADMIN") {
      return res.status(403).json({
        error:
          "⛔ Cảnh báo! Chỉ có Quản trị viên (ADMIN) mới được phép thay đổi quy định!",
      });
    }
    next();
  },
};
module.exports = authMiddleware;
