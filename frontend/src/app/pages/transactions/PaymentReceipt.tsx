import { useState } from "react";
import { Save } from "lucide-react";

const defaultAgencies = [
  { id: "DL01", name: "Đại lý A", debt: 1500000, address: "123 Nguyễn Thị Minh Khai, Quận 1", phone: "0901234567", email: "dailyA@example.com" },
  { id: "DL02", name: "Đại lý B", debt: 500000, address: "456 Lê Lợi, Quận 1", phone: "0902345678", email: "dailyB@example.com" },
  { id: "DL03", name: "Đại lý C", debt: 0, address: "789 Trần Hưng Đạo, Quận 5", phone: "0903456789", email: "dailyC@example.com" }
];

export function PaymentReceipt() {
  const [agencies] = useState(() => {
    const saved = localStorage.getItem('agencies');
    if (saved) return JSON.parse(saved);
    return defaultAgencies;
  });

  const [formData, setFormData] = useState({
    agencyId: "DL01",
    date: new Date().toISOString().split("T")[0],
    amount: "" as number | string
  });

  const selectedAgency = agencies.find((a: any) => a.id === formData.agencyId) || agencies[0] || {};

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Phiếu Thu Tiền</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6">
          <form className="space-y-6">
            <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700">Đại lý</label>
                <select 
                  value={formData.agencyId}
                  onChange={(e) => setFormData({...formData, agencyId: e.target.value})}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                >
                  {agencies.map((agency: any) => (
                    <option key={agency.id} value={agency.id}>{agency.name}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700">Số tiền nợ</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <input 
                    type="text" 
                    value={new Intl.NumberFormat('vi-VN').format(selectedAgency.debt)}
                    className="block w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 pr-12 text-gray-500 sm:text-sm text-right font-bold text-red-600"
                    readOnly
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">VNĐ</span>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Địa chỉ</label>
                <input 
                  type="text" 
                  value={selectedAgency.address}
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-gray-500 sm:text-sm"
                  readOnly
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Điện thoại</label>
                <input 
                  type="text" 
                  value={selectedAgency.phone}
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-gray-500 sm:text-sm"
                  readOnly
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input 
                  type="text" 
                  value={selectedAgency.email}
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-gray-500 sm:text-sm"
                  readOnly
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Ngày thu tiền</label>
                <input 
                  type="date" 
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Số tiền thu</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: e.target.value === "" ? "" : parseInt(e.target.value) || 0})}
                    placeholder="Ví dụ: 1000000"
                    className="block w-full rounded-md border border-gray-300 px-3 py-2 pr-12 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-right font-medium"
                    required
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">VNĐ</span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-red-500">
                  QĐ8: Số tiền thu không vượt quá số tiền đại lý đang nợ.
                </p>
              </div>
            </div>

            <div className="pt-6 flex justify-end border-t border-gray-200 mt-6">
              <button 
                type="button" 
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2"
                onClick={() => {
                  if (!formData.agencyId) {
                    alert("Vui lòng chọn đại lý!");
                    return;
                  }
                  if (!formData.date) {
                    alert("Vui lòng chọn ngày thu tiền!");
                    return;
                  }
                  if (!formData.amount || formData.amount <= 0) {
                    alert("Vui lòng nhập số tiền thu lớn hơn 0!");
                    return;
                  }

                  const newReceipt = {
                    id: Date.now().toString(),
                    agencyId: formData.agencyId,
                    date: formData.date,
                    amount: formData.amount,
                  };
                  const existing = JSON.parse(localStorage.getItem('payment_receipts') || '[]');
                  localStorage.setItem('payment_receipts', JSON.stringify([...existing, newReceipt]));
                  alert("Lưu thành công!");
                }}
              >
                <Save size={18} /> Lưu Phiếu Thu
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
