import { useState } from "react";
import { Download, Search } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { apiFetch } from "../../../../utils/api";

export function DebtReport() {
  const [formData, setFormData] = useState({ month: new Date().getMonth() + 1, year: new Date().getFullYear() });
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleGenerate = async () => {
    setLoading(true); setMessage('');
    try {
      await apiFetch('/baocao/congno', { method: 'POST', body: JSON.stringify({ thang: formData.month, nam: formData.year }) });
      const data = await apiFetch<any[]>(`/baocao/xem-congno?thang=${formData.month}&nam=${formData.year}`);
      setReports(data);
    } catch (err: any) { setMessage(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Báo Cáo Công Nợ</h1>
      {message && <div className="px-4 py-3 rounded-md text-sm bg-red-50 text-red-700 border border-red-200">{message}</div>}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-end gap-4 max-w-md">
          <div className="flex-1"><label className="block text-sm font-medium text-gray-700 mb-1">Tháng</label><select value={formData.month} onChange={(e) => setFormData({...formData, month: parseInt(e.target.value)})} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm">{Array.from({length: 12}, (_, i) => i + 1).map(m => <option key={m} value={m}>Tháng {m}</option>)}</select></div>
          <div className="flex-1"><label className="block text-sm font-medium text-gray-700 mb-1">Năm</label><input type="number" value={formData.year} onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" /></div>
          <button onClick={handleGenerate} disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 h-10 disabled:opacity-50"><Search size={16} /> {loading ? "Đang lập..." : "Lập Báo Cáo"}</button>
        </div>
      </div>
      {reports.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b bg-gray-50"><h2 className="font-semibold">Báo cáo công nợ tháng {formData.month}/{formData.year}</h2></div>
          <div className="p-6 border-b"><h3 className="text-center font-medium text-gray-700 mb-6">Biểu đồ Nợ đầu vs Nợ cuối</h3>
            <div className="h-80 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={reports} barGap={8}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="TenDaiLy" tick={{ fontSize: 12 }} /><YAxis tickFormatter={(v) => `${v/1000000}M`} tick={{ fontSize: 12 }} /><Tooltip formatter={(v: number) => [`${new Intl.NumberFormat('vi-VN').format(v)} VNĐ`]} /><Legend iconType="circle" /><Bar dataKey="NoDau" name="Nợ Đầu Kỳ" fill="#3b82f6" radius={[4,4,0,0]} /><Bar dataKey="NoCuoi" name="Nợ Cuối Kỳ" fill="#ef4444" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></div>
          </div>
          <table className="w-full text-left text-sm"><thead className="bg-white border-b"><tr><th className="px-6 py-3 font-semibold w-16">STT</th><th className="px-6 py-3 font-semibold">Tên Đại Lý</th><th className="px-6 py-3 font-semibold text-right">Nợ Đầu</th><th className="px-6 py-3 font-semibold text-right">Phát Sinh</th><th className="px-6 py-3 font-semibold text-right">Nợ Cuối</th></tr></thead>
          <tbody className="divide-y">{reports.map((r: any, i: number) => (
            <tr key={i} className="hover:bg-gray-50"><td className="px-6 py-4 text-gray-500">{i+1}</td><td className="px-6 py-4 font-medium text-indigo-600">{r.TenDaiLy}</td><td className="px-6 py-4 text-right font-medium">{new Intl.NumberFormat('vi-VN').format(r.NoDau)}</td><td className={`px-6 py-4 text-right font-medium ${Number(r.PhatSinh) > 0 ? 'text-red-600' : 'text-green-600'}`}>{Number(r.PhatSinh) > 0 ? '+' : ''}{new Intl.NumberFormat('vi-VN').format(r.PhatSinh)}</td><td className="px-6 py-4 text-right font-bold text-red-600">{new Intl.NumberFormat('vi-VN').format(r.NoCuoi)}</td></tr>
          ))}</tbody></table>
        </div>
      )}
    </div>
  );
}
