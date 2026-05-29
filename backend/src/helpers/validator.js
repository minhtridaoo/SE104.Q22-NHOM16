const validator = {
  isValidEmail: (email) => {
    if (!email) return false;
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },
  isValidPhone: (phone) => {
    if (!phone) return true;
    const regex = /^[0-9+\-\s]{10,15}$/;
    return regex.test(phone);
  },
  isNotEmpty: (str) => {
    return str !== undefined && str !== null && String(str).trim() !== "";
  },
  isPositiveNumber: (num) => {
    return num !== undefined && num !== null && !isNaN(num) && Number(num) > 0;
  },
  isNonNegativeNumber: (num) => {
    return num !== undefined && num !== null && !isNaN(num) && Number(num) >= 0;
  },
  isValidDate: (dateStr) => {
    if (!dateStr) return false;
    const date = new Date(dateStr);
    return !isNaN(date.getTime());
  },
};
module.exports = validator;
