// Đường dẫn: src/models/danhMucModel.js

// Tạm thời tạo 2 cái quận giả để test, mai mốt Tiến thay bằng câu lệnh MySQL
let mockDatabaseQuan = [
    { maQuan: 1, tenQuan: "Quận 1" },
    { maQuan: 2, tenQuan: "Quận 2" }
];

const danhMucModel = {
    // Đếm xem có bao nhiêu quận rồi
    demSoLuongQuan: async () => {
        return mockDatabaseQuan.length;
    },

    // Lưu quận mới vào Database giả
    themQuan: async (tenQuan) => {
        const quanMoi = { maQuan: mockDatabaseQuan.length + 1, tenQuan: tenQuan };
        mockDatabaseQuan.push(quanMoi);
        return quanMoi;
    }
};

module.exports = danhMucModel;