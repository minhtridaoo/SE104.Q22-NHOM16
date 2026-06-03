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
export function ExportReceiptsList() {
  const { user } = useAuth();
  const [receipts, setReceipts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [sortDesc, setSortDesc] = useState(true);
  // Columns visibility state
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(
    () => {
      const saved = localStorage.getItem("visibleColumns_ExportReceipts");
      return saved
        ? JSON.parse(saved)
        : {
            stt: true,
            daiLy: true,
            ngayXuat: true,
            tongTien: true,
            daTra: true,
            conLai: true,
          };
    },
  );
  const toggleColumn = (key: string) => {
    const next = { ...visibleColumns, [key]: !visibleColumns[key] };
    setVisibleColumns(next);
    localStorage.setItem("visibleColumns_ExportReceipts", JSON.stringify(next));
  };
  const [searchDate, setSearchDate] = useState("");
  
  const fetchReceipts = async () => {
    setLoading(true);
    try {
      let url = "/giaodich/phieuxuat/danhsach";
      if (searchDate) {
        url += `?date=${searchDate}`;
      }
      const res = await apiFetch<any>(url);
      setReceipts(res.data || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceipts();
  }, [searchDate]);
  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/giaodich/phieuxuat/${deleteId}`, { method: "DELETE" });
      setDeleteId(null);
      setMsg({
        type: "success",
        text: "Xóa phiếu xuất thành công! Tồn kho và nợ đại lý đã được hoàn trả.",
      });
      if (selectedReceipt?.SoPhieuXuat === deleteId) setSelectedReceipt(null);
      fetchData();
    } catch (err: any) {
      setDeleteId(null);
      setMsg({ type: "error", text: err.message });
    }
  };
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState({ NgayLap: "", SoTienTra: 0 });
  const handleEdit = (r: any) => {
    setEditId(r.SoPhieuXuat);
    setEditData({
      NgayLap: new Date(r.NgayLap).toISOString().split("T")[0],
      SoTienTra: r.SoTienTra,
    });
  };
  const handleSave = async (soPhieuXuat: number) => {
    try {
      await apiFetch(`/giaodich/phieuxuat/${soPhieuXuat}`, {
        method: "PUT",
        body: JSON.stringify(editData),
      });
      setEditId(null);
      setMsg({ type: "success", text: "Cập nhật phiếu xuất thành công!" });
      fetchReceipts();
    } catch (err: any) {
      setMsg({ type: "error", text: err.message });
    }
  };

  const filtered = receipts.filter((r) => {
    const cleanSearch = searchTerm.toUpperCase().replace(/^PX-?/, "");
    const matchId = String(r.SoPhieuXuat).includes(cleanSearch);
    const matchAgency = String(r.TenDaiLy || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchItem = r.chiTiet?.some((ct: any) =>
      ct.TenMatHang.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return matchId || matchAgency || matchItem;
  });

  const sorted = [...filtered].sort((a, b) => {
    const dateA = new Date(a.NgayLap).getTime();
    const dateB = new Date(b.NgayLap).getTime();
    return sortDesc ? dateB - dateA : dateA - dateB;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Danh sách phiếu xuất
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
                    stt: "STT",
                    daiLy: "Đại Lý",
                    ngayXuat: "Ngày Xuất",
                    tongTien: "Tổng Tiền",
                    daTra: "Đã Trả",
                    conLai: "Còn Lại",
                  }).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-gray-50 rounded cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={visibleColumns[key as keyof typeof visibleColumns]}
                        onChange={() => toggleColumn(key as keyof typeof visibleColumns)}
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
            to="/transactions/export"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium"
          >
            <Plus size={18} /> Thêm phiếu xuất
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
        <div className="p-4 border-b bg-gray-50 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md sm:text-sm"
              placeholder="Tìm đại lý, số phiếu hoặc mặt hàng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Ngày xuất:</span>
            <input
              type="date"
              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
            />
            {searchDate && (
              <button
                onClick={() => setSearchDate("")}
                className="text-sm text-red-600 hover:text-red-800 underline"
              >
                Bỏ lọc
              </button>
            )}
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
                  {visibleColumns.ngayXuat && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Ngày Xuất
                    </th>
                  )}
                  {visibleColumns.tongTien && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Tổng Tiền
                    </th>
                  )}
                  {visibleColumns.daTra && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Đã Trả
                    </th>
                  )}
                  {visibleColumns.conLai && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Còn Lại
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
                      key={r.SoPhieuXuat}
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
                                PX-{r.SoPhieuXuat}
                              </span>
                            </div>
                          </div>
                        </td>
                      )}
                      {editId === r.SoPhieuXuat ? (
                        <>
                          {visibleColumns.ngayXuat && (
                            <td className="px-6 py-4 text-sm">
                              <input
                                type="date"
                                value={editData.NgayLap}
                                onChange={(e) =>
                                  setEditData({
                                    ...editData,
                                    NgayLap: e.target.value,
                                  })
                                }
                                className="rounded border border-gray-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </td>
                          )}
                          {visibleColumns.tongTien && (
                            <td className="px-6 py-4 text-sm text-right font-semibold">
                              {new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(r.TongTien)}
                            </td>
                          )}
                          {visibleColumns.daTra && (
                            <td className="px-6 py-4 text-sm text-right">
                              <input
                                type="number"
                                value={editData.SoTienTra}
                                onChange={(e) =>
                                  setEditData({
                                    ...editData,
                                    SoTienTra: Number(e.target.value),
                                  })
                                }
                                className="rounded border border-gray-300 px-2 py-1 text-sm w-36 text-right focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </td>
                          )}
                          {visibleColumns.conLai && (
                            <td className="px-6 py-4 text-sm text-right font-bold text-red-600">
                              {new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(
                                Math.max(0, r.TongTien - editData.SoTienTra),
                              )}
                            </td>
                          )}
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                className="p-1.5 rounded hover:bg-green-100 text-green-600 cursor-pointer"
                                onClick={() => handleSave(r.SoPhieuXuat)}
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
                          {visibleColumns.ngayXuat && (
                            <td className="px-6 py-4 text-sm text-gray-500">
                              {new Date(r.NgayLap).toLocaleDateString("en-GB")}
                            </td>
                          )}
                          {visibleColumns.tongTien && (
                            <td className="px-6 py-4 text-sm text-right font-semibold">
                              {new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(r.TongTien)}
                            </td>
                          )}
                          {visibleColumns.daTra && (
                            <td className="px-6 py-4 text-sm text-right font-medium text-green-600">
                              {new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(r.SoTienTra)}
                            </td>
                          )}
                          {visibleColumns.conLai && (
                            <td className="px-6 py-4 text-sm text-right font-bold text-red-600">
                              {new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              }).format(r.ConLai)}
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
                                  onClick={() => setDeleteId(r.SoPhieuXuat)}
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
                      Chưa có phiếu xuất nào.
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
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b bg-gray-50">
              <h2 className="text-lg font-bold">Chi tiết Phiếu Xuất</h2>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-500">Số phiếu</p>
                  <p className="font-semibold text-indigo-600">
                    PX-{selectedReceipt.SoPhieuXuat}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Ngày lập</p>
                  <p className="font-medium">
                    {new Date(selectedReceipt.NgayLap).toLocaleDateString(
                      "en-GB",
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Đại lý</p>
                  <p className="font-medium">{selectedReceipt.TenDaiLy}</p>
                </div>
              </div>
              <h3 className="font-semibold mb-3 border-b pb-2">
                Danh sách mặt hàng xuất
              </h3>
              <table className="w-full text-left text-sm border border-gray-200 rounded-md mb-6">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-center w-12">STT</th>
                    <th className="px-4 py-2">Mặt Hàng</th>
                    <th className="px-4 py-2 text-center">ĐVT</th>
                    <th className="px-4 py-2 text-right">SL</th>
                    <th className="px-4 py-2 text-right">Thành Tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {selectedReceipt.chiTiet?.map((ct: any, idx: number) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 text-center text-gray-500">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-2 font-medium">{ct.TenMatHang}</td>
                      <td className="px-4 py-2 text-center text-gray-500">
                        {ct.TenDVT}
                      </td>
                      <td className="px-4 py-2 text-right font-medium">
                        {ct.SoLuongXuat}
                      </td>
                      <td className="px-4 py-2 text-right font-semibold">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(ct.ThanhTien)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-end">
                <div className="w-64 space-y-2 text-sm">
                  <div className="flex justify-between pb-2 border-b">
                    <span>Tổng tiền:</span>
                    <span className="font-semibold">
                      {new Intl.NumberFormat("vi-VN").format(
                        selectedReceipt.TongTien,
                      )}{" "}
                      ₫
                    </span>
                  </div>
                  <div className="flex justify-between pb-2 border-b">
                    <span>Đã trả:</span>
                    <span className="font-semibold text-green-600">
                      {new Intl.NumberFormat("vi-VN").format(
                        selectedReceipt.SoTienTra,
                      )}{" "}
                      ₫
                    </span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="font-medium">Còn lại:</span>
                    <span className="font-bold text-red-600">
                      {new Intl.NumberFormat("vi-VN").format(
                        selectedReceipt.ConLai,
                      )}{" "}
                      ₫
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-4 border-t bg-gray-50 flex justify-between">
              {user?.role !== "USER" && (
                <button
                  onClick={() => {
                    setDeleteId(selectedReceipt.SoPhieuXuat);
                  }}
                  className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 flex items-center gap-2"
                >
                  <Trash2 size={16} /> Xóa phiếu xuất này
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
                    Xóa phiếu xuất PX-{deleteId}?
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Xóa phiếu xuất sẽ <strong>hoàn trả số lượng hàng</strong> về
                    tồn kho và <strong>trừ nợ</strong> của đại lý tương ứng.
                    Hành động này không thể hoàn tác.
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
