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
  tonKho: number;
}
export function ExportReceipt() {
  const [agencies, setAgencies] = useState<DaiLy[]>([]);
  const [availableItems, setAvailableItems] = useState<MatHang[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [formData, setFormData] = useState({
    maDL: 0,
    date: new Date().toISOString().split("T")[0],
    amountPaid: "" as number | string,
  });
  const [items, setItems] = useState<ExportItem[]>([]);
  const [tyLeXuat, setTyLeXuat] = useState(1.02);
  useEffect(() => {
    (async () => {
      try {
        const [agRes, itemRes, thamSoRes] = await Promise.all([
          apiFetch<ApiListResponse<DaiLy>>("/daily/danhsach"),
          apiFetch<MatHang[]>("/danhmuc/mathang"),
          apiFetch<any[]>("/thamso"),
        ]);
        const ag = agRes.data || [];
        setAgencies(ag);
        setAvailableItems(itemRes);
        if (ag.length > 0) setFormData((p) => ({ ...p, maDL: ag[0].MaDaiLy }));
        const tyLe = thamSoRes.find((t: any) => t.TenThamSo === "TyLeXuat");
        const ratio = tyLe ? tyLe.GiaTri : 1.02;
        setTyLeXuat(ratio);
        if (itemRes.length > 0) {
          const firstItem = itemRes[0];
          const donGia = firstItem.DonGiaXuat > 0 ? firstItem.DonGiaXuat : 0;
          setItems([
            {
              id: 1,
              maMatHang: firstItem.MaMatHang,
              tenMatHang: firstItem.TenMatHang,
              tenDVT: firstItem.TenDVT,
              soLuong: "",
              donGia,
              thanhTien: 0,
              tonKho: firstItem.SoLuongHang,
            },
          ]);
        }
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);
  // Tính đơn giá xuất cho mặt hàng (fallback nếu DonGiaXuat = 0)
  const getDonGia = (item: MatHang): number => {
    if (item.DonGiaXuat && item.DonGiaXuat > 0) return item.DonGiaXuat;
    return 0; // Mặt hàng chưa nhập hàng → không có giá
  };
  const handleAddItem = () => {
    if (!availableItems.length) return;
    const f = availableItems[0];
    setItems([
      ...items,
      {
        id: Date.now(),
        maMatHang: f.MaMatHang,
        tenMatHang: f.TenMatHang,
        tenDVT: f.TenDVT,
        soLuong: "",
        donGia: getDonGia(f),
        thanhTien: 0,
        tonKho: f.SoLuongHang,
      },
    ]);
  };
  const handleItemChange = (idx: number, maMatHang: number) => {
    const s = availableItems.find((i) => i.MaMatHang === maMatHang);
    if (!s) return;
    const donGia = getDonGia(s);
    const n = [...items];
    n[idx] = {
      ...n[idx],
      maMatHang: s.MaMatHang,
      tenMatHang: s.TenMatHang,
      tenDVT: s.TenDVT,
      donGia,
      thanhTien: (Number(n[idx].soLuong) || 0) * donGia,
      tonKho: s.SoLuongHang,
    };
    setItems(n);
  };
  const handleQtyChange = (idx: number, value: string) => {
    const raw = value === "" ? "" : parseInt(value) || 0;
    const v = raw === "" ? "" : Math.max(0, raw as number);
    const n = [...items];
    n[idx].soLuong = v;
    n[idx].thanhTien = (Number(v) || 0) * (Number(n[idx].donGia) || 0);
    setItems(n);
  };
  const totalAmount = items.reduce((s, i) => s + i.thanhTien, 0);
  const amountPaid = Number(formData.amountPaid) || 0;
  const remaining = totalAmount - amountPaid;
  // Tìm đại lý được chọn
  const selectedAgency = agencies.find((a) => a.MaDaiLy === formData.maDL);
  const handleSave = async () => {
    setMessage({ type: "", text: "" });
    if (!formData.maDL || items.length === 0) {
      setMessage({ type: "error", text: "Thiếu thông tin!" });
      return;
    }
    // Validate: kiểm tra tất cả mặt hàng có đơn giá > 0
    const itemNoPrice = items.find((i) => !i.donGia || i.donGia <= 0);
    if (itemNoPrice) {
      setMessage({
        type: "error",
        text: `Mặt hàng "${itemNoPrice.tenMatHang}" chưa có đơn giá xuất! Cần nhập hàng trước để tạo giá.`,
      });
      return;
    }
    // Validate: kiểm tra số lượng > 0
    const itemNoQty = items.find((i) => !i.soLuong || Number(i.soLuong) <= 0);
    if (itemNoQty) {
      setMessage({
        type: "error",
        text: `Vui lòng nhập số lượng xuất cho "${itemNoQty.tenMatHang}".`,
      });
      return;
    }
    if (totalAmount <= 0) {
      setMessage({ type: "error", text: "Tổng tiền phải lớn hơn 0!" });
      return;
    }
    // Validate: số tiền trả không được vượt tổng tiền
    if (amountPaid > totalAmount) {
      setMessage({
        type: "error",
        text: `Số tiền trả (${new Intl.NumberFormat("vi-VN").format(amountPaid)} ₫) không được vượt quá tổng tiền hàng (${new Intl.NumberFormat("vi-VN").format(totalAmount)} ₫)!`,
      });
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/giaodich/phieuxuat", {
        method: "POST",
        body: JSON.stringify({
          maDL: Number(formData.maDL),
          ngayXuat: formData.date,
          tongTien: totalAmount,
          soTienTra: amountPaid,
          conLai: remaining,
          chiTietXuat: items.map((i) => ({
            MaMatHang: i.maMatHang,
            SoLuongXuat: Number(i.soLuong),
            ThanhTien: i.thanhTien,
          })),
        }),
      });
      setMessage({ type: "success", text: "Lập phiếu xuất thành công!" });
      // Reset form
      setItems([]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Lỗi không xác định";
      setMessage({ type: "error", text: msg });
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Phiếu Xuất Hàng</h1>
      {message.text && (
        <div
          className={`px-4 py-3 rounded-md text-sm ${message.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}
        >
          {message.text}
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Đại lý
            </label>
            <select
              value={formData.maDL}
              onChange={(e) =>
                setFormData({ ...formData, maDL: Number(e.target.value) })
              }
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 sm:text-sm"
            >
              {agencies.map((a) => (
                <option key={a.MaDaiLy} value={a.MaDaiLy}>
                  {a.TenDaiLy} ({a.TenLoaiDaily})
                </option>
              ))}
            </select>
            {selectedAgency && (
              <p className="text-xs text-gray-500 mt-1">
                Tiền nợ hiện tại:{" "}
                <span
                  className={
                    selectedAgency.TienNo > 0
                      ? "text-red-600 font-medium"
                      : "text-green-600"
                  }
                >
                  {new Intl.NumberFormat("vi-VN").format(
                    selectedAgency.TienNo || 0,
                  )}{" "}
                  ₫
                </span>
                {" • "}Nợ tối đa:{" "}
                {new Intl.NumberFormat("vi-VN").format(
                  selectedAgency.NoToiDa || 0,
                )}{" "}
                ₫
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Ngày lập
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 sm:text-sm"
            />
          </div>
        </div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium">Chi tiết xuất hàng</h3>
          <button
            type="button"
            onClick={handleAddItem}
            className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-medium"
          >
            <Plus size={16} /> Thêm dòng
          </button>
        </div>
        <div className="border border-gray-200 rounded-md overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-700 border-b">
              <tr>
                <th className="px-4 py-2 w-12 text-center">STT</th>
                <th className="px-4 py-2">Mặt Hàng</th>
                <th className="px-4 py-2 w-20">ĐVT</th>
                <th className="px-4 py-2 w-20 text-right">Tồn kho</th>
                <th className="px-4 py-2 w-24 text-right">SL Xuất</th>
                <th className="px-4 py-2 w-32 text-right">Đơn Giá Xuất</th>
                <th className="px-4 py-2 w-32 text-right">Thành Tiền</th>
                <th className="px-4 py-2 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-gray-400 text-sm"
                  >
                    Nhấn "+ Thêm dòng" để thêm mặt hàng xuất
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-center text-gray-500">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-2">
                      <select
                        className="w-full border border-gray-200 bg-white rounded px-2 py-1 text-sm"
                        value={item.maMatHang}
                        onChange={(e) =>
                          handleItemChange(idx, Number(e.target.value))
                        }
                      >
                        {availableItems.map((o) => (
                          <option key={o.MaMatHang} value={o.MaMatHang}>
                            {o.TenMatHang}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2 text-center text-gray-500">
                      {item.tenDVT}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <span
                        className={`text-xs font-medium px-1.5 py-0.5 rounded ${item.tonKho > 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}
                      >
                        {item.tonKho}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min="1"
                        max={item.tonKho}
                        value={item.soLuong}
                        placeholder="0"
                        className={`w-full border rounded text-right px-2 py-1 text-sm ${Number(item.soLuong) > item.tonKho ? "border-red-400 bg-red-50" : "border-gray-300"}`}
                        onChange={(e) => handleQtyChange(idx, e.target.value)}
                      />
                      {Number(item.soLuong) > item.tonKho && (
                        <p className="text-xs text-red-500 mt-0.5">
                          Vượt tồn kho!
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-2 text-right">
                      {item.donGia > 0 ? (
                        <span className="font-medium text-gray-700">
                          {new Intl.NumberFormat("vi-VN").format(item.donGia)}
                        </span>
                      ) : (
                        <span className="text-xs text-red-500 italic">
                          Chưa nhập hàng
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-right font-semibold text-indigo-600">
                      {new Intl.NumberFormat("vi-VN").format(item.thanhTien)}
                    </td>
                    <td className="px-4 py-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          setItems(items.filter((i) => i.id !== item.id))
                        }
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {}
        <div className="mt-6 flex justify-end">
          <div className="w-1/2 min-w-72 border border-gray-200 rounded-md overflow-hidden">
            <div className="p-3 border-b flex justify-between bg-gray-50">
              <span className="font-semibold">Tổng tiền hàng:</span>
              <span className="font-bold text-lg">
                {new Intl.NumberFormat("vi-VN").format(totalAmount)} ₫
              </span>
            </div>
            <div className="p-3 border-b flex justify-between items-center">
              <span className="font-semibold">Số tiền trả:</span>
              <input
                type="number"
                min="0"
                value={formData.amountPaid}
                placeholder="0"
                onChange={(e) => {
                  const val =
                    e.target.value === "" ? "" : parseInt(e.target.value) || 0;
                  // Chặn ngay trên UI: không cho nhập quá tổng tiền
                  if (
                    typeof val === "number" &&
                    val > totalAmount &&
                    totalAmount > 0
                  ) {
                    setFormData({ ...formData, amountPaid: totalAmount });
                  } else {
                    setFormData({ ...formData, amountPaid: val });
                  }
                }}
                className={`border rounded px-2 py-1 text-right w-40 ${amountPaid > totalAmount && totalAmount > 0 ? "border-red-400 bg-red-50" : "border-gray-300"}`}
              />
              {amountPaid > totalAmount && totalAmount > 0 && (
                <p className="text-xs text-red-500 mt-1">
                  Không được vượt tổng tiền!
                </p>
              )}
            </div>
            <div
              className={`p-3 flex justify-between ${remaining > 0 ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}
            >
              <span className="font-bold">Còn lại (nợ):</span>
              <span className="font-bold">
                {new Intl.NumberFormat("vi-VN").format(remaining)} ₫
              </span>
            </div>
          </div>
        </div>
        <div className="pt-6 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || items.length === 0}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={18} /> {loading ? "Đang lưu..." : "Lưu Phiếu Xuất"}
          </button>
        </div>
      </div>
    </div>
  );
}
