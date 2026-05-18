import { useState, useEffect } from "react";
import { Search, Plus, FileText, Eye, Building2, X } from "lucide-react";
import { Link } from "react-router";
import { apiFetch } from "../../../../utils/api";

export function ExportReceiptsList() {
  const [receipts, setReceipts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const res = await apiFetch<any>('/giaodich/phieuxuat/danhsach'); setReceipts(res.data || []); } catch (err: any) { console.error(err); } finally { setLoading(false); }
    })();
  }, []);

  const filtered = receipts.filter(r => String(r.TenDaiLy || '').toLowerCase().includes(searchTerm.toLowerCase()) || String(r.SoPhieuXuat).includes(searchTerm));

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Danh sách phiếu xuất</h1>
        <Link to="/transactions/export" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium"><Plus size={18} /> Thêm phiếu xuất</Link>
      </div>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b bg-gray-50"><div className="relative w-72"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /><input type="text" className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md sm:text-sm" placeholder="Tìm kiếm..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div></div>
        <div className="overflow-x-auto">
          {loading ? <div className="p-8 text-center text-gray-500">Đang tải...</div> : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">STT</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Đại Lý</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày Xuất</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Tổng Tiền</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Đã Trả</th><th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Còn Lại</th><th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Thao tác</th></tr></thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.length > 0 ? filtered.map((r: any, i: number) => (
                <tr key={r.SoPhieuXuat} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-500">{i+1}</td>
                  <td className="px-6 py-4"><div className="flex items-center"><Building2 className="h-4 w-4 text-gray-400 mr-2" /><span className="text-sm font-medium">{r.TenDaiLy}</span></div></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(r.NgayLap).toLocaleDateString('vi-VN')}</td>
                  <td className="px-6 py-4 text-sm text-right font-semibold">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(r.TongTien)}</td>
                  <td className="px-6 py-4 text-sm text-right font-medium text-green-600">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(r.SoTienTra)}</td>
                  <td className="px-6 py-4 text-sm text-right font-bold text-red-600">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(r.ConLai)}</td>
                  <td className="px-6 py-4 text-center"><button className="text-indigo-600 hover:text-indigo-900" onClick={() => setSelectedReceipt(r)}><Eye className="h-5 w-5 mx-auto" /></button></td>
                </tr>
              )) : <tr><td colSpan={7} className="px-6 py-10 text-center text-sm text-gray-500">Chưa có phiếu xuất nào.</td></tr>}
            </tbody>
          </table>)}
        </div>
      </div>
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b bg-gray-50"><h2 className="text-lg font-bold">Chi tiết Phiếu Xuất</h2><button onClick={() => setSelectedReceipt(null)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button></div>
            <div className="p-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 mb-6"><div><p className="text-sm text-gray-500">Số phiếu</p><p className="font-medium">PX-{selectedReceipt.SoPhieuXuat}</p></div><div><p className="text-sm text-gray-500">Ngày lập</p><p className="font-medium">{new Date(selectedReceipt.NgayLap).toLocaleDateString('vi-VN')}</p></div><div><p className="text-sm text-gray-500">Đại lý</p><p className="font-medium">{selectedReceipt.TenDaiLy}</p></div></div>
              <table className="w-full text-left text-sm border border-gray-200 rounded-md mb-6"><thead className="bg-gray-50"><tr><th className="px-4 py-2 text-center w-12">STT</th><th className="px-4 py-2">Mặt Hàng</th><th className="px-4 py-2 text-center">ĐVT</th><th className="px-4 py-2 text-right">SL</th><th className="px-4 py-2 text-right">Thành Tiền</th></tr></thead>
              <tbody className="divide-y">{selectedReceipt.chiTiet?.map((ct: any, idx: number) => (
                <tr key={idx}><td className="px-4 py-2 text-center text-gray-500">{idx+1}</td><td className="px-4 py-2 font-medium">{ct.TenMatHang}</td><td className="px-4 py-2 text-center text-gray-500">{ct.TenDVT}</td><td className="px-4 py-2 text-right">{ct.SoLuongXuat}</td><td className="px-4 py-2 text-right font-medium">{new Intl.NumberFormat('vi-VN').format(ct.ThanhTien)}</td></tr>
              ))}</tbody></table>
              <div className="flex justify-end"><div className="w-64 space-y-2 text-sm"><div className="flex justify-between pb-2 border-b"><span>Tổng tiền:</span><span className="font-semibold">{new Intl.NumberFormat('vi-VN').format(selectedReceipt.TongTien)} ₫</span></div><div className="flex justify-between pb-2 border-b"><span>Đã trả:</span><span className="font-semibold text-green-600">{new Intl.NumberFormat('vi-VN').format(selectedReceipt.SoTienTra)} ₫</span></div><div className="flex justify-between pt-1"><span className="font-medium">Còn lại:</span><span className="font-bold text-red-600">{new Intl.NumberFormat('vi-VN').format(selectedReceipt.ConLai)} ₫</span></div></div></div>
            </div>
            <div className="p-4 border-t bg-gray-50 flex justify-end"><button onClick={() => setSelectedReceipt(null)} className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm">Đóng</button></div>
          </div>
        </div>
      )}
    </div>
  );
}