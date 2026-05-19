import { useState, useEffect } from "react";
import { Save, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "../../../../utils/api";
import type { DaiLy, MatHang, ApiListResponse } from "../../../../types";

interface ExportItem {
  id: number;
  maMatHang: number;
  tenMatHang: string;
  tenDVT: string;
  soLuong: string | number;
  donGia: number;
  thanhTien: number;
}

export function ExportReceipt() {
  const [agencies, setAgencies] = useState<DaiLy[]>([]);
  const [availableItems, setAvailableItems] = useState<MatHang[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({ maDL: 0, date: new Date().toISOString().split("T")[0], amountPaid: "" as number | string });
  const [items, setItems] = useState<ExportItem[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [agRes, itemRes] = await Promise.all([
          apiFetch<ApiListResponse<DaiLy>>('/daily/danhsach'),
          apiFetch<MatHang[]>('/danhmuc/mathang')
        ]);
        const ag = agRes.data || [];
        setAgencies(ag);
        setAvailableItems(itemRes);
        if (ag.length > 0) setFormData(p => ({ ...p, maDL: ag[0].MaDaiLy }));
        if (itemRes.length > 0) setItems([{ id: 1, maMatHang: itemRes[0].MaMatHang, tenMatHang: itemRes[0].TenMatHang, tenDVT: itemRes[0].TenDVT, soLuong: "", donGia: itemRes[0].DonGiaXuat || 0, thanhTien: 0 }]);
      } catch (err) { console.error(err); }
    })();
  }, []);

  const handleAddItem = () => {
    if (!availableItems.length) return;
    const f = availableItems[0];
    setItems([...items, { id: Date.now(), maMatHang: f.MaMatHang, tenMatHang: f.TenMatHang, tenDVT: f.TenDVT, soLuong: "", donGia: f.DonGiaXuat || 0, thanhTien: 0 }]);
  };
  const calcTotal = () => items.reduce((s, i) => s + (Number(i.soLuong) || 0) * (Number(i.donGia) || 0), 0);
  const totalAmount = calcTotal();
  const amountPaid = Number(formData.amountPaid) || 0;
  const remaining = totalAmount - amountPaid;

  const handleSave = async () => {
    setMessage({ type: '', text: '' });
    if (!formData.maDL || items.length === 0) { setMessage({ type: 'error', text: 'Thiếu thông tin!' }); return; }
    setLoading(true);
    try {
      await apiFetch('/giaodich/phieuxuat', { method: 'POST', body: JSON.stringify({
        maDL: Number(formData.maDL), ngayXuat: formData.date, tongTien: totalAmount, soTienTra: amountPaid, conLai: remaining,
        chiTietXuat: items.map(i => ({ MaMatHang: i.maMatHang, SoLuongXuat: Number(i.soLuong), ThanhTien: Number(i.soLuong) * Number(i.donGia) }))
      })});
      setMessage({ type: 'success', text: 'Lập phiếu xuất thành công!' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Lỗi không xác định";
      setMessage({ type: 'error', text: msg });
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Phiếu Xuất Hàng</h1>
      {message.text && <div className={`px-4 py-3 rounded-md text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>{message.text}</div>}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Đại lý</label>
            <select value={formData.maDL} onChange={(e) => setFormData({...formData, maDL: Number(e.target.value)})} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 sm:text-sm">
              {agencies.map((a) => <option key={a.MaDaiLy} value={a.MaDaiLy}>{a.TenDaiLy} ({a.TenLoaiDaily})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Ngày lập</label>
            <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 sm:text-sm" />
          </div>
        </div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium">Chi tiết xuất hàng</h3>
          <button type="button" onClick={handleAddItem} className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-medium"><Plus size={16} /> Thêm dòng</button>
        </div>
        <div className="border border-gray-200 rounded-md overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-700 border-b"><tr><th className="px-4 py-2 w-12 text-center">STT</th><th className="px-4 py-2">Mặt Hàng</th><th className="px-4 py-2 w-20">ĐVT</th><th className="px-4 py-2 w-24 text-right">SL Xuất</th><th className="px-4 py-2 w-32 text-right">Đơn Giá</th><th className="px-4 py-2 w-32 text-right">Thành Tiền</th><th className="px-4 py-2 w-12"></th></tr></thead>
            <tbody className="divide-y divide-gray-200">
              {items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-center text-gray-500">{idx + 1}</td>
                  <td className="px-4 py-2"><select className="w-full border-transparent bg-transparent p-1 text-sm" value={item.maMatHang} onChange={(e) => { const s = availableItems.find(i => i.MaMatHang === Number(e.target.value)); if (s) { const n = [...items]; n[idx] = { ...n[idx], maMatHang: s.MaMatHang, tenMatHang: s.TenMatHang, tenDVT: s.TenDVT, donGia: s.DonGiaXuat || 0, thanhTien: (Number(n[idx].soLuong) || 0) * (s.DonGiaXuat || 0) }; setItems(n); } }}>{availableItems.map(o => <option key={o.MaMatHang} value={o.MaMatHang}>{o.TenMatHang}</option>)}</select></td>
                  <td className="px-4 py-2 text-center text-gray-500">{item.tenDVT}</td>
                  <td className="px-4 py-2"><input type="number" min="1" value={item.soLuong} placeholder="1" className="w-full border-gray-300 rounded text-right p-1 text-sm" onChange={(e) => { const v = e.target.value === "" ? "" : parseInt(e.target.value) || 0; const n = [...items]; n[idx].soLuong = v; n[idx].thanhTien = (Number(v) || 0) * (Number(n[idx].donGia) || 0); setItems(n); }} /></td>
                  <td className="px-4 py-2"><input type="number" value={item.donGia} className="w-full border-gray-300 bg-gray-100 rounded text-right p-1 text-sm text-gray-500 cursor-not-allowed" readOnly /></td>
                  <td className="px-4 py-2 text-right font-medium">{new Intl.NumberFormat('vi-VN').format(item.thanhTien)}</td>
                  <td className="px-4 py-2 text-center"><button type="button" onClick={() => setItems(items.filter(i => i.id !== item.id))} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex justify-end">
          <div className="w-1/2 min-w-72 border border-gray-200 rounded-md">
            <div className="p-3 border-b flex justify-between bg-gray-50"><span className="font-semibold">Tổng tiền:</span><span className="font-bold">{new Intl.NumberFormat('vi-VN').format(totalAmount)} ₫</span></div>
            <div className="p-3 border-b flex justify-between items-center"><span className="font-semibold">Số tiền trả:</span><input type="number" value={formData.amountPaid} placeholder="VND" onChange={(e) => setFormData({...formData, amountPaid: e.target.value === "" ? "" : parseInt(e.target.value) || 0})} className="border border-gray-300 rounded px-2 py-1 text-right w-40" /></div>
            <div className="p-3 flex justify-between bg-red-50 text-red-700"><span className="font-bold">Còn lại:</span><span className="font-bold">{new Intl.NumberFormat('vi-VN').format(remaining)} ₫</span></div>
          </div>
        </div>
        <div className="pt-6 flex justify-end">
          <button type="button" onClick={handleSave} disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2 disabled:opacity-50">
            <Save size={18} /> {loading ? "Đang lưu..." : "Lưu Phiếu Xuất"}
          </button>
        </div>
      </div>
    </div>
  );
}
