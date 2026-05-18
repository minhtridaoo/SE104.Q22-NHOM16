import { useState, useEffect } from "react";
import { Search, Plus, FileText, Eye, Building2, X } from "lucide-react";
import { Link } from "react-router";
import { apiFetch } from "../../../../utils/api";

export function PaymentReceiptsList() {
  const [receipts, setReceipts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const res = await apiFetch<any>('/giaodich/phieuthu/danhsach'); setReceipts(res.data || []); } catch (err: any) { console.error(err); } finally { setLoading(false); }
    })();
  }, []);

  const filtered = receipts.filter(r => String(r.TenDaiLy || '').toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Danh sách phiếu thu</h1>
        <Link to="/transactions/receipt" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium"><Plus size={18} /> Thêm phiếu thu</Link>
      </div>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b bg-gray-50"><div className="relative w-72"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><input type="text" className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md sm:text-sm" placeholder="Tìm kiếm theo đại lý..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div></div>
        <div className="overflow-x-auto">
          {loading ? <div className="p-8 text-center text-gray-500">Đang tải...</div> : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">STT</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Đại Lý</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày Thu</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Số Tiền Thu</th><th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Thao tác</th></tr></thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.length > 0 ? filtered.map((r: any, i: number) => (
                <tr key={r.SoPhieuThu} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-500">{i+1}</td>
                  <td className="px-6 py-4"><div className="flex items-center"><Building2 className="h-4 w-4 text-gray-400 mr-2" /><span className="text-sm font-medium">{r.TenDaiLy}</span></div></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(r.NgayThuTien).toLocaleDateString('vi-VN')}</td>
                  <td className="px-6 py-4 text-sm text-right font-bold text-green-600">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(r.SoTienThu)}</td>
                  <td className="px-6 py-4 text-center"><button className="text-indigo-600 hover:text-indigo-900" onClick={() => setSelectedReceipt(r)}><Eye className="h-5 w-5 mx-auto" /></button></td>
                </tr>
              )) : <tr><td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-500">Chưa có phiếu thu nào.</td></tr>}
            </tbody>
          </table>)}
        </div>
      </div>
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b bg-gray-50"><h2 className="text-lg font-bold">Chi tiết Phiếu Thu</h2><button onClick={() => setSelectedReceipt(null)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button></div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between pb-3 border-b"><span className="text-gray-500">Số phiếu:</span><span className="font-medium">PT-{selectedReceipt.SoPhieuThu}</span></div>
              <div className="flex justify-between pb-3 border-b"><span className="text-gray-500">Ngày thu:</span><span className="font-medium">{new Date(selectedReceipt.NgayThuTien).toLocaleDateString('vi-VN')}</span></div>
              <div className="flex justify-between pb-3 border-b"><span className="text-gray-500">Đại lý:</span><span className="font-bold text-indigo-600">{selectedReceipt.TenDaiLy}</span></div>
              <div className="flex justify-between pt-2"><span className="font-semibold">Số tiền thu:</span><span className="font-bold text-2xl text-green-600">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedReceipt.SoTienThu)}</span></div>
            </div>
            <div className="p-4 border-t bg-gray-50 flex justify-end"><button onClick={() => setSelectedReceipt(null)} className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm">Đóng</button></div>
          </div>
        </div>
      )}
    </div>
  );
}