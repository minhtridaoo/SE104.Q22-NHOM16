import { useState, useEffect } from "react";
import { apiFetch } from "../../../../utils/api";
export function NewAgency() {
  const [quanList, setQuanList] = useState<any[]>([]);
  const [loaiList, setLoaiList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [formData, setFormData] = useState({
    tenDaiLy: "",
    loaiDaily: "",
    dienThoai: "",
    diaChi: "",
    maQuan: "",
    email: "",
    ngayTiepNhan: new Date().toISOString().split("T")[0],
  });
  // Lấy danh sách Quận và Loại Đại Lý từ Backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quan, loai] = await Promise.all([
          apiFetch<any[]>("/danhmuc/quan"),
          apiFetch<any[]>("/danhmuc/loaidaily"),
        ]);
        setQuanList(quan);
        setLoaiList(loai);
        if (loai.length > 0)
          setFormData((prev) => ({
            ...prev,
            loaiDaily: String(loai[0].MaLoaiDaily),
          }));
        if (quan.length > 0)
          setFormData((prev) => ({ ...prev, maQuan: String(quan[0].MaQuan) }));
      } catch (err: any) {
        setMessage({
          type: "error",
          text: "Không thể tải dữ liệu danh mục: " + err.message,
        });
      }
    };
    fetchData();
  }, []);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      await apiFetch("/daily/them", {
        method: "POST",
        body: JSON.stringify({
          tenDaiLy: formData.tenDaiLy,
          loaiDaily: Number(formData.loaiDaily),
          dienThoai: formData.dienThoai,
          diaChi: formData.diaChi,
          maQuan: Number(formData.maQuan),
          email: formData.email,
          ngayTiepNhan: formData.ngayTiepNhan,
        }),
      });
      setMessage({ type: "success", text: "Thêm đại lý thành công!" });
      setFormData({
        tenDaiLy: "",
        loaiDaily: loaiList.length > 0 ? String(loaiList[0].MaLoaiDaily) : "",
        dienThoai: "",
        diaChi: "",
        maQuan: quanList.length > 0 ? String(quanList[0].MaQuan) : "",
        email: "",
        ngayTiepNhan: new Date().toISOString().split("T")[0],
      });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Tiếp nhận đại lý
      </h1>
      {message.text && (
        <div
          className={`mb-4 px-4 py-3 rounded-md text-sm ${
            message.type === "success"
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên đại lý
                </label>
                <input
                  type="text"
                  value={formData.tenDaiLy}
                  onChange={(e) =>
                    setFormData({ ...formData, tenDaiLy: e.target.value })
                  }
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                  placeholder="Nhập tên đại lý"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loại đại lý
                </label>
                <select
                  value={formData.loaiDaily}
                  onChange={(e) =>
                    setFormData({ ...formData, loaiDaily: e.target.value })
                  }
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                >
                  {loaiList.map((loai: any) => (
                    <option key={loai.MaLoaiDaily} value={loai.MaLoaiDaily}>
                      {loai.LoaiDaily} (Nợ tối đa:{" "}
                      {new Intl.NumberFormat("vi-VN").format(loai.NoToiDa)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Điện thoại
                </label>
                <input
                  type="text"
                  value={formData.dienThoai}
                  onChange={(e) =>
                    setFormData({ ...formData, dienThoai: e.target.value })
                  }
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                  placeholder="Nhập số điện thoại"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Địa chỉ
                </label>
                <input
                  type="text"
                  value={formData.diaChi}
                  onChange={(e) =>
                    setFormData({ ...formData, diaChi: e.target.value })
                  }
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                  placeholder="Nhập địa chỉ"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quận
                </label>
                <select
                  value={formData.maQuan}
                  onChange={(e) =>
                    setFormData({ ...formData, maQuan: e.target.value })
                  }
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                >
                  {quanList.map((q: any) => (
                    <option key={q.MaQuan} value={q.MaQuan}>
                      {q.TenQuan}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                  placeholder="Nhập email"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày tiếp nhận
                </label>
                <input
                  type="date"
                  value={formData.ngayTiepNhan}
                  onChange={(e) =>
                    setFormData({ ...formData, ngayTiepNhan: e.target.value })
                  }
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm text-gray-700"
                  required
                />
              </div>
            </div>
            <div className="pt-4 flex justify-start">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors disabled:opacity-50"
              >
                {loading ? "Đang xử lý..." : "Thêm đại lý"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
