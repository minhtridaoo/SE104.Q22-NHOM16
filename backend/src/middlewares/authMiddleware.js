const jwt = require("jsonwebtoken");
require("dotenv").config();
const SECRET = process.env.JWT_SECRET || "se104-nhom16-secret-key-2024";
const authMiddleware = {
  kiemTraDangNhap: (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Bạn chưa đăng nhập!",
      });
    }
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({
        error: "Token hết hạn hoặc không hợp lệ!",
      });
    }
  },
  kiemTraQuyen: (allowedRoles) => {
    return (req, res, next) => {
      if (!req.user || !allowedRoles.includes(req.user.quyen)) {
        return res.status(403).json({
          error: "Bạn không có quyền thực hiện chức năng này!",
        });
      }
      next();
    };
  },
  kiemTraAdmin: (req, res, next) => {
    if (!req.user || req.user.quyen !== "ADMIN") {
      return res.status(403).json({
        error: "Chỉ có Quản trị viên (ADMIN) mới được phép!",
      });
    }
    next();
  },
};
module.exports = authMiddleware;
