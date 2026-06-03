import { useState, useEffect } from "react";
import { Save, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "../../../../utils/api";
import type { MatHang } from "../../../../types";
interface ImportItem {
  id: number;
  maMatHang: number;
  tenMatHang: string;
  tenDVT: string;
  soLuong: string | number;
  donGia: string | number;
  thanhTien: number;
}
export function ImportReceipt() {
  const [availableItems, setAvailableItems] = useState<MatHang[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const data = await apiFetch<MatHang[]>("/danhmuc/mathang");
        setAvailableItems(data);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Lỗi không xác định";
        console.error("Lỗi tải mặt hàng:", msg);
      }
    };
    fetchItems();
  }, []);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
  });
  const [items, setItems] = useState<ImportItem[]>([
    {
      id: 1,
      maMatHang: 0,
      tenMatHang: "",
      tenDVT: "",
      soLuong: "",
      donGia: "",
      thanhTien: 0,
    },
  ]);
  // Khi có mặt hàng, set mặc định cho dòng đầu
  useEffect(() => {
    if (availableItems.length > 0 && items[0]?.maMatHang === 0) {
      const first = availableItems[0];
      setItems([
        {
          id: 1,
          maMatHang: first.MaMatHang,
          tenMatHang: first.TenMatHang,
          tenDVT: first.TenDVT,
          soLuong: "",
          donGia: "",
          thanhTien: 0,
        },
      ]);
    }
  }, [availableItems]);
  const handleAddItem = () => {
    if (availableItems.length === 0) return;
    const first = availableItems[0];
    setItems([
      ...items,
      {
        id: Date.now(),
        maMatHang: first.MaMatHang,
        tenMatHang: first.TenMatHang,
        tenDVT: first.TenDVT,
        soLuong: "",
        donGia: "",
        thanhTien: 0,
      },
    ]);
  };
  const handleRemoveItem = (id: number) => {
    setItems(items.filter((item) => item.id !== id));
  };
  const calculateTotal = () => {
    return items.reduce(
      (sum, item) =>
        sum + (Number(item.soLuong) || 0) * (Number(item.donGia) || 0),
      0,
    );
  };
  const handleSave = async () => {
    setMessage({ type: "", text: "" });
    if (!formData.date) {
      setMessage({ type: "error", text: "Vui lòng chọn ngày lập phiếu!" });
      return;
    }
    if (items.length === 0) {
      setMessage({
        type: "error",
        text: "Vui lòng thêm ít nhất một mặt hàng!",
      });
      return;
    }
    const invalid = items.find(
      (i) =>
        !i.soLuong ||
        Number(i.soLuong) <= 0 ||
        !i.donGia ||
        Number(i.donGia) <= 0,
    );
    if (invalid) {
      setMessage({
        type: "error",
        text: "Số lượng và đơn giá phải lớn hơn 0!",
      });
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/giaodich/phieunhap", {
        method: "POST",
        body: JSON.stringify({
          ngayLap: formData.date,
          tongTien: calculateTotal(),
          chiTietNhap: items.map((i) => ({
            MaMatHang: i.maMatHang,
            SoLuongNhap: Number(i.soLuong),
            DonGiaNhap: Number(i.donGia),
            ThanhTien: Number(i.soLuong) * Number(i.donGia),
          })),
        }),
      });
      setMessage({
        type: "success",
        text: "Tuyệt vời! Phiếu nhập hàng đã được lưu và kho hàng đã được cập nhật thành công.",
      });
      setFormData({ date: new Date().toISOString().split("T")[0] });
      if (availableItems.length > 0) {
        const first = availableItems[0];
        setItems([{
          id: Date.now(),
          maMatHang: first.MaMatHang,
          tenMatHang: first.TenMatHang,
          tenDVT: first.TenDVT,
          soLuong: "",
          donGia: "",
          thanhTien: 0,
        }]);
      } else {
        setItems([]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Lỗi không xác định";
      setMessage({ type: "error", text: msg });
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Phiếu Nhập Hàng</h1>
      {message.text && (
        <div
          className={`px-4 py-3 rounded-md text-sm ${message.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}
        >
          {message.text}
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6">
          <form className="space-y-6">
            <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Ngày lập phiếu
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                  required
                />
              </div>
            </div>
            <div className="mt-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Chi tiết nhập hàng</h3>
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
                  <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-2 font-semibold w-12 text-center">
                        STT
                      </th>
                      <th className="px-4 py-2 font-semibold">Mặt Hàng</th>
                      <th className="px-4 py-2 font-semibold w-24">ĐVT</th>
                      <th className="px-4 py-2 font-semibold w-24 text-right">
                        Số Lượng
                      </th>
                      <th className="px-4 py-2 font-semibold w-32 text-right">
                        Đơn Giá
                      </th>
                      <th className="px-4 py-2 font-semibold w-32 text-right">
                        Thành Tiền
                      </th>
                      <th className="px-4 py-2 font-semibold w-12 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {items.map((item, index) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-center text-gray-500">
                          {index + 1}
                        </td>
                        <td className="px-4 py-2">
                          <select
                            className="w-full border-transparent bg-transparent focus:border-indigo-500 focus:ring-0 rounded-sm p-1"
                            value={item.maMatHang}
                            onChange={(e) => {
                              const selected = availableItems.find(
                                (i) => i.MaMatHang === Number(e.target.value),
                              );
                              if (selected) {
                                const newItems = [...items];
                                newItems[index].maMatHang = selected.MaMatHang;
                                newItems[index].tenMatHang =
                                  selected.TenMatHang;
                                newItems[index].tenDVT = selected.TenDVT;
                                setItems(newItems);
                              }
                            }}
                          >
                            {availableItems.map((opt) => (
                              <option key={opt.MaMatHang} value={opt.MaMatHang}>
                                {opt.TenMatHang}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-2 text-center text-gray-500 bg-gray-50/50">
                          {item.tenDVT}
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="number"
                            min="1"
                            value={item.soLuong}
                            placeholder="1"
                            className="w-full border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500 text-right p-1"
                            onChange={(e) => {
                              const val =
                                e.target.value === ""
                                  ? ""
                                  : parseInt(e.target.value) || 0;
                              const newItems = [...items];
                              newItems[index].soLuong = val;
                              newItems[index].thanhTien =
                                (Number(val) || 0) *
                                (Number(newItems[index].donGia) || 0);
                              setItems(newItems);
                            }}
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="number"
                            min="0"
                            value={item.donGia}
                            placeholder="VND"
                            className="w-full border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500 text-right p-1"
                            onChange={(e) => {
                              const val =
                                e.target.value === ""
                                  ? ""
                                  : parseInt(e.target.value) || 0;
                              const newItems = [...items];
                              newItems[index].donGia = val;
                              newItems[index].thanhTien =
                                (Number(newItems[index].soLuong) || 0) *
                                (Number(val) || 0);
                              setItems(newItems);
                            }}
                          />
                        </td>
                        <td className="px-4 py-2 text-right font-medium text-gray-900">
                          {new Intl.NumberFormat("vi-VN").format(
                            item.thanhTien,
                          )}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-red-500 hover:text-red-700 p-1"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t border-gray-200">
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-3 text-right font-semibold text-gray-700"
                      >
                        Tổng tiền:
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-red-600 text-base">
                        {new Intl.NumberFormat("vi-VN").format(
                          calculateTotal(),
                        )}{" "}
                        ₫
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
            <div className="pt-6 flex justify-end">
              <button
                type="button"
                onClick={handleSave}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={18} /> {loading ? "Đang lưu..." : "Lưu Phiếu Nhập"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
