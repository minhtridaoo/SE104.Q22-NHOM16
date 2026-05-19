// File: src/helpers/validator.js — Hàm validate dữ liệu đầu vào
const validator = {
    // Kiểm tra email hợp lệ
    isValidEmail: (email) => {
        if (!email) return false;
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    // Kiểm tra số điện thoại hợp lệ (10-15 ký tự, chỉ số và dấu +)
    isValidPhone: (phone) => {
        if (!phone) return true; // Phone không bắt buộc
        const regex = /^[0-9+\-\s]{10,15}$/;
        return regex.test(phone);
    },

    // Kiểm tra chuỗi không rỗng
    isNotEmpty: (str) => {
        return str !== undefined && str !== null && String(str).trim() !== '';
    },

    // Kiểm tra số dương
    isPositiveNumber: (num) => {
        return num !== undefined && num !== null && !isNaN(num) && Number(num) > 0;
    },

    // Kiểm tra số không âm
    isNonNegativeNumber: (num) => {
        return num !== undefined && num !== null && !isNaN(num) && Number(num) >= 0;
    },

    // Kiểm tra ngày hợp lệ (YYYY-MM-DD)
    isValidDate: (dateStr) => {
        if (!dateStr) return false;
        const date = new Date(dateStr);
        return !isNaN(date.getTime());
    }
};

module.exports = validator;
