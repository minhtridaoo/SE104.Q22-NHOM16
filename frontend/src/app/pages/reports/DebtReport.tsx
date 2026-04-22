import { useState } from "react";
import { Download, Search } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export function DebtReport() {
  const [formData, setFormData] = useState({
    month: 10,
    year: 2023
  });

  // Chuyển reports ra khỏi useState để dữ liệu cập nhật ngay lập tức (tránh lỗi HMR giữ state cũ)
  const reports = [
    { id: "DL01", name: "Đại lý A", initialDebt: 500000, incurredDebt: 1000000, finalDebt: 1500000 },
    { id: "DL02", name: "Đại lý B", initialDebt: 1200000, incurredDebt: 500000, finalDebt: 1700000 },
    { id: "DL03", name: "Đại lý C", initialDebt: 2000000, incurredDebt: -2000000, finalDebt: 0 },
    { id: "DL04", name: "Đại lý D", initialDebt: 1000000, incurredDebt: 1000000, finalDebt: 2000000 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Báo Cáo Công Nợ</h1>
        <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 flex items-center gap-2">
          <Download size={16} /> Xuất Excel
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-end gap-4 max-w-md">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tháng</label>
            <select 
              value={formData.month}
              onChange={(e) => setFormData({...formData, month: parseInt(e.target.value)})}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            >
              {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>Tháng {m}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Năm</label>
            <input 
              type="number" 
              value={formData.year}
              onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors flex items-center gap-2 h-10">
            <Search size={16} /> Lập Báo Cáo
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h2 className="font-semibold text-gray-800">
            Báo cáo công nợ tháng {formData.month} năm {formData.year}
          </h2>
        </div>

        <div className="mb-8 p-6 bg-white border-b border-gray-100">
          <h3 className="text-center font-medium text-gray-700 mb-6">Biểu đồ so sánh Nợ đầu và Nợ cuối</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={reports.map(r => ({
                  ...r, 
                  noDauKy: Number(r.initialDebt) || 0,
                  noCuoiKy: Number(r.finalDebt) || 0
                }))} 
                margin={{ top: 10, right: 30, left: 20, bottom: 5 }} 
                barGap={8}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  tickFormatter={(value) => `${value / 1000000}M`}
                />
                <Tooltip 
                  formatter={(value: number) => [`${new Intl.NumberFormat('vi-VN').format(value)} VNĐ`]}
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                {/* Đổi hoàn toàn dataKey để phá bộ nhớ đệm (HMR cache) của trình duyệt */}
                <Bar key="noDau" dataKey="noDauKy" name="Nợ Đầu Kỳ" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar key="noCuoi" dataKey="noCuoiKy" name="Nợ Cuối Kỳ" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-white text-gray-700 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-semibold w-16">STT</th>
                <th className="px-6 py-3 font-semibold">Mã Đại Lý</th>
                <th className="px-6 py-3 font-semibold">Tên Đại Lý</th>
                <th className="px-6 py-3 font-semibold text-right">Nợ Đầu (VNĐ)</th>
                <th className="px-6 py-3 font-semibold text-right">Phát Sinh (VNĐ)</th>
                <th className="px-6 py-3 font-semibold text-right">Nợ Cuối (VNĐ)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {reports.map((report, index) => (
                <tr key={report.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{report.id}</td>
                  <td className="px-6 py-4 text-indigo-600 font-medium">{report.name}</td>
                  <td className="px-6 py-4 text-right font-medium text-gray-900">
                    {new Intl.NumberFormat('vi-VN').format(report.initialDebt)}
                  </td>
                  <td className={`px-6 py-4 text-right font-medium ${report.incurredDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {report.incurredDebt > 0 ? '+' : ''}{new Intl.NumberFormat('vi-VN').format(report.incurredDebt)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-red-600">
                    {new Intl.NumberFormat('vi-VN').format(report.finalDebt)}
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
