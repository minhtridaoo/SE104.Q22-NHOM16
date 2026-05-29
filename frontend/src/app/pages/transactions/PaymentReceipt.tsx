import { useState, useEffect } from "react";
import { Save } from "lucide-react";
import { apiFetch } from "../../../../utils/api";
export function PaymentReceipt() {
  const [agencies, setAgencies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [formData, setFormData] = useState({
    maDL: 0,
    date: new Date().toISOString().split("T")[0],
    amount: "" as number | string,
  });
  const fetchAgencies = async () => {
    try {
      const res = await apiFetch<any>("/daily/danhsach");
      const ag = res.data || [];
      setAgencies(ag);
      setFormData((p) => {
        if (p.maDL && ag.some((a: any) => a.MaDaiLy === p.maDL)) {
          return p;
        }
        return { ...p, maDL: ag.length > 0 ? ag[0].MaDaiLy : 0 };
      });
    } catch (err: any) {
      console.error(err);
    }
  };
  useEffect(() => {
    fetchAgencies();
  }, []);
  const selectedAgency =
    agencies.find((a: any) => a.MaDaiLy === formData.maDL) || {};
  const handleSave = async () => {
    setMessage({ type: "", text: "" });
    if (!formData.maDL) {
      setMessage({ type: "error", text: "Chọn đại lý!" });
      return;
    }
    if (!formData.amount || Number(formData.amount) <= 0) {
      setMessage({ type: "error", text: "Số tiền thu phải lớn hơn 0!" });
      return;
    }
    const maxAllowed = selectedAgency.TienNo || 0;
    if (Number(formData.amount) > maxAllowed) {
      setMessage({
        type: "error",
        text: `Số tiền thu không được vượt quá số tiền đại lý đang nợ (${new Intl.NumberFormat("vi-VN").format(maxAllowed)} VNĐ)!`,
      });
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/giaodich/phieuthu", {
        method: "POST",
        body: JSON.stringify({
          maDL: Number(formData.maDL),
          ngayThu: formData.date,
          soTienThu: Number(formData.amount),
        }),
      });
      setMessage({ type: "success", text: "Lập phiếu thu tiền thành công!" });
      setFormData((p) => ({ ...p, amount: "" }));
      await fetchAgencies();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Phiếu Thu Tiền</h1>
      {message.text && (
        <div
          className={`px-4 py-3 rounded-md text-sm ${message.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}
        >
          {message.text}
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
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
              {agencies.map((a: any) => (
                <option key={a.MaDaiLy} value={a.MaDaiLy}>
                  {a.TenDaiLy}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Số tiền nợ hiện tại
            </label>
            <div className="mt-1 relative">
              <input
                type="text"
                value={new Intl.NumberFormat("vi-VN").format(
                  selectedAgency.TienNo || 0,
                )}
                className="block w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 pr-12 text-right font-bold text-red-600 sm:text-sm"
                readOnly
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <span className="text-gray-500 sm:text-sm">VNĐ</span>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Ngày thu tiền
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 sm:text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Số tiền thu
            </label>
            <div className="mt-1 relative">
              <input
                type="number"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount:
                      e.target.value === ""
                        ? ""
                        : parseInt(e.target.value) || 0,
                  })
                }
                placeholder="Nhập số tiền"
                className="block w-full rounded-md border border-gray-300 px-3 py-2 pr-12 text-right font-medium sm:text-sm"
                required
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <span className="text-gray-500 sm:text-sm">VNĐ</span>
              </div>
            </div>
            {formData.amount !== "" && Number(formData.amount) > 0 && (
              <p className="mt-1 text-xs text-indigo-600 font-medium">
                = {Number(formData.amount).toLocaleString("vi-VN")} VNĐ
              </p>
            )}
            <p className="mt-1 text-xs text-red-500">
              QĐ: Số tiền thu không vượt quá số tiền đại lý đang nợ.
            </p>
          </div>
        </div>
        <div className="pt-6 flex justify-end border-t border-gray-200 mt-6">
          <button
            type="button"
            onClick={handleSave}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={18} /> {loading ? "Đang lưu..." : "Lưu Phiếu Thu"}
          </button>
        </div>
      </div>
    </div>
  );
}
