import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  FileText,
  Eye,
  Building2,
  X,
  Trash2,
  AlertCircle,
  SlidersHorizontal,
  Edit2,
  Check,
  ArrowUpDown,
} from "lucide-react";
import { Link } from "react-router";
import { apiFetch } from "../../../../utils/api";
import { useAuth } from "../../contexts/AuthContext";
export function PaymentReceiptsList() {
  const { user } = useAuth();
  const [receipts, setReceipts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [sortDesc, setSortDesc] = useState(true);

  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(
    () => {
      const saved = localStorage.getItem("visibleColumns_PaymentReceipts");
      return saved
        ? JSON.parse(saved)
        : {
            stt: true,
            daiLy: true,
            ngayThu: true,
            tienNoHienTai: true,
            soTienThu: true,
          };
    },
  );
  const toggleColumn = (key: string) => {
    const next = { ...visibleColumns, [key]: !visibleColumns[key] };
    setVisibleColumns(next);
    localStorage.setItem(
      "visibleColumns_PaymentReceipts",
      JSON.stringify(next),
    );
  };
  const [filterDate, setFilterDate] = useState("");
  const fetchData = async () => {
    try {
      const url = filterDate ? `/giaodich/phieuthu/danhsach?date=${filterDate}` : "/giaodich/phieuthu/danhsach";
      const res = await apiFetch<any>(url);
      setReceipts(res.data || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchData();
  }, [filterDate]);
  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/giaodich/phieuthu/${deleteId}`, { method: "DELETE" });
      setDeleteId(null);
      setMsg({
        type: "success",
        text: "Xóa phiếu thu thành công! Nợ đại lý đã được khôi phục.",
      });
      if (selectedReceipt?.SoPhieuThu === deleteId) setSelectedReceipt(null);
      fetchData();
    } catch (err: any) {
      setDeleteId(null);
      setMsg({ type: "error", text: err.message });
    }
  };
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState({ NgayThuTien: "", SoTienThu: 0 });
  const handleEdit = (r: any) => {
    setEditId(r.SoPhieuThu);
    setEditData({
      NgayThuTien: new Date(r.NgayThuTien).toISOString().split("T")[0],
      SoTienThu: r.SoTienThu,
    });
  };
  const handleSave = async (soPhieuThu: number) => {
    try {
      await apiFetch(`/giaodich/phieuthu/${soPhieuThu}`, {
        method: "PUT",
        body: JSON.stringify(editData),
      });
      setEditId(null);
      setMsg({ type: "success", text: "Cập nhật phiếu thu thành công!" });
      fetchData();
    } catch (err: any) {
      setMsg({ type: "error", text: err.message });
    }
  };
  const filtered = receipts.filter((r) => {
    const term = searchTerm.toLowerCase();
    const tenDaiLy = String(r.TenDaiLy || "").toLowerCase();
    const soPhieuThu = String(r.SoPhieuThu || "");
    const ptSoPhieuThu = `pt-${soPhieuThu}`;
    return tenDaiLy.includes(term) || soPhieuThu.includes(term) || ptSoPhieuThu.includes(term);
  });

  const sorted = [...filtered].sort((a, b) => {
    const dateA = new Date(a.NgayThuTien).getTime();
    const dateB = new Date(b.NgayThuTien).getTime();
    return sortDesc ? dateB - dateA : dateA - dateB;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Danh sách phiếu thu
        </h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setShowColumnDropdown(!showColumnDropdown)}
              className="inline-flex items-center gap-2 rounded-md bg-white border border-gray-300 px-3 py-1.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none"
            >
              <SlidersHorizontal size={16} />
              Tùy chỉnh cột
            </button>
            {showColumnDropdown && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowColumnDropdown(false)}
                ></div>
                <div className="absolute right-0 z-20 mt-2 w-56 rounded-md bg-white shadow-lg border border-gray-200 p-2 space-y-1">
                  <div className="px-2 py-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider border-b mb-1">
                    Hiển thị cột
                  </div>
                  {Object.entries({
                    daiLy: "Đại Lý",
                    ngayThu: "Ngày Thu",
                    tienNoHienTai: "Nợ Hiện Tại",
                    soTienThu: "Số Tiền Thu",
                  }).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-gray-50 rounded cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={visibleColumns[key]}
                        onChange={() => toggleColumn(key)}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </div>
          <Link
            to="/transactions/receipt"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium"
          >
            <Plus size={18} /> Thêm phiếu thu
          </Link>
        </div>
      </div>
      {msg.text && (
        <div
          className={`px-4 py-3 rounded-md text-sm ${msg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}
        >
          {msg.text}
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md sm:text-sm"
                placeholder="Tìm kiếm theo đại lý..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 border border-gray-300 rounded-md px-3 py-2 bg-white">
              <span className="text-sm text-gray-500 whitespace-nowrap">Ngày:</span>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="text-sm text-gray-700 outline-none bg-transparent"
              />
              {filterDate && (
                <button
                  onClick={() => setFilterDate("")}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                  title="Xóa bộ lọc ngày"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Sắp xếp:</span>
            <button
              onClick={() => setSortDesc(!sortDesc)}
              className="p-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center gap-1 text-sm text-gray-700"
              title="Đảo chiều sắp xếp"
            >
              <ArrowUpDown size={16} />
              {sortDesc ? "Mới nhất" : "Cũ nhất"}
            </button>
          </div>
          <span className="text-sm text-gray-500">
            Tổng: {sorted.length} phiếu
          </span>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Đang tải...</div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {visibleColumns.stt && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      STT
                    </th>
                  )}
                  {visibleColumns.daiLy && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Đại Lý
                    </th>
                  )}
                  {visibleColumns.ngayThu && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Ngày Thu
                    </th>
                  )}
                  {visibleColumns.tienNoHienTai && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Nợ Hiện Tại
                    </th>
                  )}
                  {visibleColumns.soTienThu && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Số Tiền Thu
                    </th>
                  )}
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase w-28">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sorted.length > 0 ? (
                  sorted.map((r: any, i: number) => (
                    <tr
                      key={r.SoPhieuThu}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      {visibleColumns.stt && (
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {i + 1}
                        </td>
                      )}
                      {visibleColumns.daiLy && (
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <Building2 className="h-4 w-4 text-gray-400 mr-2" />
                            <div>
                              <span className="text-sm font-medium block">
                                {r.TenDaiLy}
                              </span>
                              <span className="text-xs text-gray-400">
                                PT-{r.SoPhieuThu}
                              </span>
                            </div>
                          </div>
                        </td>
                      )}
                      {editId === r.SoPhieuThu ? (
                        <>
                          {visibleColumns.ngayThu && (
                            <td className="px-6 py-4 text-sm">
                              <input
                                type="date"
                                value={editData.NgayThuTien}
                                onChange={(e) =>
                                  setEditData({
                                    ...editData,
                                    NgayThuTien: e.target.value,
                                  })
                                }
                                className="rounded border border-gray-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </td>
                          )}
                          {visibleColumns.tienNoHienTai && (
                            <td className="px-6 py-4 text-sm text-right font-medium text-red-600">
                              {new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(r.TienNoHienTai || 0)}
                            </td>
                          )}
                          {visibleColumns.soTienThu && (
                            <td className="px-6 py-4 text-sm text-right">
                              <input
                                type="number"
                                value={editData.SoTienThu}
                                onChange={(e) =>
                                  setEditData({
                                    ...editData,
                                    SoTienThu: Number(e.target.value),
                                  })
                                }
                                className="rounded border border-gray-300 px-2 py-1 text-sm w-36 text-right focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </td>
                          )}
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                className="p-1.5 rounded hover:bg-green-100 text-green-600 cursor-pointer"
                                onClick={() => handleSave(r.SoPhieuThu)}
                                title="Lưu"
                              >
                                <Check size={16} />
                              </button>
                              <button
                                className="p-1.5 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                                onClick={() => setEditId(null)}
                                title="Hủy"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          {visibleColumns.ngayThu && (
                            <td className="px-6 py-4 text-sm text-gray-500">
                              {new Date(r.NgayThuTien).toLocaleDateString(
                                "en-GB",
                              )}
                            </td>
                          )}
                          {visibleColumns.tienNoHienTai && (
                            <td className="px-6 py-4 text-sm text-right font-medium text-red-600">
                              {new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(r.TienNoHienTai || 0)}
                            </td>
                          )}
                          {visibleColumns.soTienThu && (
                            <td className="px-6 py-4 text-sm text-right font-bold text-green-600">
                              {new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(r.SoTienThu)}
                            </td>
                          )}
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              {user?.role !== "USER" && (
                                <button
                                  className="p-1.5 rounded hover:bg-blue-100 text-blue-600"
                                  onClick={() => handleEdit(r)}
                                  title="Sửa"
                                >
                                  <Edit2 size={16} />
                                </button>
                              )}
                              <button
                                className="p-1.5 rounded hover:bg-blue-100 text-blue-600"
                                onClick={() => setSelectedReceipt(r)}
                                title="Xem chi tiết"
                              >
                                <Eye size={16} />
                              </button>
                              {user?.role !== "USER" && (
                                <button
                                  className="p-1.5 rounded hover:bg-red-100 text-red-600"
                                  onClick={() => setDeleteId(r.SoPhieuThu)}
                                  title="Xóa phiếu"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={
                        Object.values(visibleColumns).filter(Boolean).length + 1
                      }
                      className="px-6 py-10 text-center text-sm text-gray-500"
                    >
                      <FileText className="h-10 w-10 text-gray-300 mb-2 mx-auto" />
                      Chưa có phiếu thu nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-4 border-b bg-gray-50">
              <h2 className="text-lg font-bold">Chi tiết Phiếu Thu</h2>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between pb-3 border-b">
                <span className="text-gray-500">Số phiếu:</span>
                <span className="font-semibold text-indigo-600">
                  PT-{selectedReceipt.SoPhieuThu}
                </span>
              </div>
              <div className="flex justify-between pb-3 border-b">
                <span className="text-gray-500">Ngày thu:</span>
                <span className="font-medium">
                  {new Date(selectedReceipt.NgayThuTien).toLocaleDateString(
                    "en-GB",
                  )}
                </span>
              </div>
              <div className="flex justify-between pb-3 border-b">
                <span className="text-gray-500">Đại lý:</span>
                <span className="font-bold">{selectedReceipt.TenDaiLy}</span>
              </div>
              <div className="flex justify-between pb-3 border-b">
                <span className="text-gray-500">Nợ hiện tại của đại lý:</span>
                <span className="font-semibold text-red-600">
                  {new Intl.NumberFormat("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  }).format(selectedReceipt.TienNoHienTai || 0)}
                </span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="font-semibold">Số tiền thu:</span>
                <span className="font-bold text-2xl text-green-600">
                  {new Intl.NumberFormat("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  }).format(selectedReceipt.SoTienThu)}
                </span>
              </div>
            </div>
            <div className="p-4 border-t bg-gray-50 flex justify-between">
              {user?.role !== "USER" && (
                <button
                  onClick={() => {
                    setDeleteId(selectedReceipt.SoPhieuThu);
                  }}
                  className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 flex items-center gap-2"
                >
                  <Trash2 size={16} /> Xóa phiếu thu này
                </button>
              )}
              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
      {}
      {deleteId !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <AlertCircle
                  className="text-red-500 shrink-0 mt-0.5"
                  size={20}
                />
                <div>
                  <h3 className="font-bold text-gray-900">
                    Xóa phiếu thu PT-{deleteId}?
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Xóa phiếu thu sẽ <strong>khôi phục lại số nợ</strong> của
                    đại lý tương ứng (cộng thêm số tiền thu của phiếu này vào
                    nợ). Hành động này không thể hoàn tác.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
                >
                  Xác nhận xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
