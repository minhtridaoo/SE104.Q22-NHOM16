import { useState } from "react";
import { Search, Download } from "lucide-react";

export function SearchAgency() {
  const [agencies, setAgencies] = useState(() => {
    const saved = localStorage.getItem('agencies');
    if (saved) return JSON.parse(saved);
    return [
      { id: "DL01", name: "Đại lý A", type: "Loại 1", district: "Quận 1", debt: 1500000 },
      { id: "DL02", name: "Đại lý B", type: "Loại 2", district: "Quận 3", debt: 500000 },
      { id: "DL03", name: "Đại lý C", type: "Loại 1", district: "Tân Bình", debt: 0 },
      { id: "DL04", name: "Đại lý D", type: "Loại 2", district: "Quận 1", debt: 2000000 },
    ];
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Danh sách đại lý</h1>
        <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 flex items-center gap-2">
          <Download size={16} /> Xuất Excel
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên đại lý</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Nhập tên hoặc mã đại lý..." 
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quận</label>
            <select className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm">
              <option value="">Tất cả</option>
              <option value="Q1">Quận 1</option>
              <option value="Q3">Quận 3</option>
              <option value="TB">Tân Bình</option>
            </select>
          </div>
          <div className="flex items-end">
            <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors">
              Tra cứu
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-6 py-3 font-semibold w-16">STT</th>
                <th className="px-6 py-3 font-semibold">Đại Lý</th>
                <th className="px-6 py-3 font-semibold">Loại</th>
                <th className="px-6 py-3 font-semibold">Quận</th>
                <th className="px-6 py-3 font-semibold text-right">Tiền Nợ (VNĐ)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {agencies.map((agency, index) => (
                <tr key={agency.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4 font-medium text-indigo-600 hover:underline cursor-pointer">
                    {agency.name} <span className="text-xs text-gray-400 block font-normal">{agency.id}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${agency.type === 'Loại 1' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                      {agency.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">{agency.district}</td>
                  <td className="px-6 py-4 text-right font-medium text-red-600">
                    {new Intl.NumberFormat('vi-VN').format(agency.debt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
