import { useState } from "react";
import { Eye, Download } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export function SalesReport() {
  const [formData, setFormData] = useState({
    month: 10,
    year: 2023
  });

  const [reports] = useState([
    { id: "DL01", name: "Đại lý A", count: 12, total: 15000000, ratio: 37.5 },
    { id: "DL02", name: "Đại lý B", count: 8, total: 10000000, ratio: 25.0 },
    { id: "DL03", name: "Đại lý C", count: 5, total: 5000000, ratio: 12.5 },
    { id: "DL04", name: "Đại lý D", count: 10, total: 10000000, ratio: 25.0 },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Báo cáo doanh số</h1>
        <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 flex items-center gap-2">
          <Download size={16} /> Xuất Báo Cáo
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-48">
            <select 
              value={formData.month}
              onChange={(e) => setFormData({...formData, month: parseInt(e.target.value)})}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm bg-white"
            >
              <option value="">Chọn tháng</option>
              {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>Tháng {m}</option>
              ))}
            </select>
          </div>
          
          <div className="w-48">
            <select 
              value={formData.year}
              onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm bg-white"
            >
              <option value="">Chọn năm</option>
              <option value={2022}>2022</option>
              <option value={2023}>2023</option>
              <option value={2024}>2024</option>
            </select>
          </div>
          
          <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors h-[38px] whitespace-nowrap">
            Xem báo cáo
          </button>
        </div>

        <div className="mb-8 bg-gray-50 p-4 rounded-lg border border-gray-100">
          <h3 className="text-center font-medium text-gray-700 mb-4">Biểu đồ doanh số các đại lý trong tháng {formData.month}/{formData.year}</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reports} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  tickFormatter={(value) => `${value / 1000000}M`}
                />
                <Tooltip 
                  formatter={(value: number) => [`${new Intl.NumberFormat('vi-VN').format(value)} VNĐ`, 'Doanh số']}
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="total" fill="#4F46E5" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-gray-200 rounded-md overflow-hidden">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-medium w-16">STT</th>
                <th className="px-6 py-3 font-medium">Đại lý</th>
                <th className="px-6 py-3 font-medium">Số phiếu xuất</th>
                <th className="px-6 py-3 font-medium">Tổng giá trị</th>
                <th className="px-6 py-3 font-medium">Tỷ lệ</th>
                <th className="px-6 py-3 font-medium text-center w-24">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {reports.map((report, index) => (
                <tr key={report.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{report.name}</td>
                  <td className="px-6 py-4">{report.count}</td>
                  <td className="px-6 py-4 text-gray-900 font-medium">
                    {new Intl.NumberFormat('vi-VN').format(report.total)}
                  </td>
                  <td className="px-6 py-4">
                    {report.ratio.toFixed(1)}%
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center text-gray-400">
                      <button className="hover:text-blue-600" title="Xem chi tiết">
                        <Eye size={18} />
                      </button>
                    </div>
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
