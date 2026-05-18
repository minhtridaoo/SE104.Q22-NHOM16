import { useState } from "react";
import { Download, Search } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { apiFetch } from "../../../../utils/api";

export function SalesReport() {
  const [formData, setFormData] = useState({ month: new Date().getMonth() + 1, year: new Date().getFullYear() });
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleGenerate = async () => {
    setLoading(true); setMessage('');
    try {
      await apiFetch('/baocao/doanhthu', { method: 'POST', body: JSON.stringify({ thang: formData.month, nam: formData.year }) });
      const data = await apiFetch<any[]>(`/baocao/xem-doanhthu?thang=${formData.month}&nam=${formData.year}`);
      setReports(data);
    } catch (err: any) { setMessage(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Báo cáo doanh số</h1>
      {message && <div className="px-4 py-3 rounded-md text-sm bg-red-50 text-red-700 border border-red-200">{message}</div>}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-48"><select value={formData.month} onChange={(e) => setFormData({...formData, month: parseInt(e.target.value)})} className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm">{Array.from({length: 12}, (_, i) => i + 1).map(m => <option key={m} value={m}>Tháng {m}</option>)}</select></div>
          <div className="w-48"><input type="number" value={formData.year} onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})} className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm" /></div>
          <button onClick={handleGenerate} disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm disabled:opacity-50 flex items-center gap-2"><Search size={16} /> {loading ? "Đang lập..." : "Lập & Xem báo cáo"}</button>
        </div>
        {reports.length > 0 && (
          <>
            <div className="mb-8 bg-gray-50 p-4 rounded-lg border"><h3 className="text-center font-medium text-gray-700 mb-4">Biểu đồ doanh số tháng {formData.month}/{formData.year}</h3>
              <div className="h-72 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={reports}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="TenDaiLy" tick={{ fontSize: 12 }} /><YAxis tickFormatter={(v) => `${v/1000000}M`} tick={{ fontSize: 12 }} /><Tooltip formatter={(v: number) => [`${new Intl.NumberFormat('vi-VN').format(v)} VNĐ`, 'Doanh số']} /><Bar dataKey="TongTriGia" fill="#4F46E5" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
            </div>
            <table className="w-full text-left text-sm border border-gray-200 rounded-md"><thead className="bg-gray-50"><tr><th className="px-6 py-3 font-medium w-16">STT</th><th className="px-6 py-3 font-medium">Đại lý</th><th className="px-6 py-3 font-medium">Số phiếu xuất</th><th className="px-6 py-3 font-medium">Tổng giá trị</th><th className="px-6 py-3 font-medium">Tỷ lệ</th></tr></thead>
            <tbody className="divide-y">{reports.map((r: any, i: number) => (
              <tr key={i} className="hover:bg-gray-50"><td className="px-6 py-4 text-gray-500">{i+1}</td><td className="px-6 py-4 font-medium">{r.TenDaiLy}</td><td className="px-6 py-4">{r.SoLuongPhieuXuat}</td><td className="px-6 py-4 font-medium">{new Intl.NumberFormat('vi-VN').format(r.TongTriGia)}</td><td className="px-6 py-4">{Number(r.TiLe).toFixed(1)}%</td></tr>
            ))}</tbody></table>
          </>
        )}
      </div>
    </div>
  );
}
