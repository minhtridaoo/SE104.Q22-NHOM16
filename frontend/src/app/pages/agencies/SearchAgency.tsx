import { useState, useEffect } from "react";
import {
  Search,
  Edit2,
  Trash2,
  X,
  Check,
  AlertCircle,
  SlidersHorizontal,
} from "lucide-react";
import { apiFetch } from "../../../../utils/api";
import type { DaiLy, ApiListResponse } from "../../../../types";
import { useAuth } from "../../contexts/AuthContext";
export function SearchAgency() {
  const { user } = useAuth();
  const [agencies, setAgencies] = useState<DaiLy[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterQuan, setFilterQuan] = useState("");
  const [filterLoai, setFilterLoai] = useState("");
  const [loading, setLoading] = useState(true);
  const [quanList, setQuanList] = useState<any[]>([]);
  const [loaiList, setLoaiList] = useState<any[]>([]);
  const [msg, setMsg] = useState({ type: "", text: "" });
  // Columns visibility state
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(
    () => {
      const saved = localStorage.getItem("visibleColumns_SearchAgency");
      return saved
        ? JSON.parse(saved)
        : {
            stt: true,
            tenDaiLy: true,
            loai: true,
            quan: true,
            dienThoai: true,
            email: true,
            diaChi: true,
            ngayTiepNhan: true,
            tienNo: true,
          };
    },
  );
  const toggleColumn = (key: string) => {
    const next = { ...visibleColumns, [key]: !visibleColumns[key] };
    setVisibleColumns(next);
    localStorage.setItem("visibleColumns_SearchAgency", JSON.stringify(next));
  };
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState({
    tenDaiLy: "",
    loaiDaily: "",
    dienThoai: "",
    diaChi: "",
    maQuan: "",
    email: "",
  });
  // Delete state
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteName, setDeleteName] = useState("");
  const fetchData = async () => {
    try {
      const [res, quan, loai] = await Promise.all([
        apiFetch<ApiListResponse<DaiLy>>("/daily/danhsach"),
        apiFetch<any[]>("/danhmuc/quan"),
        apiFetch<any[]>("/danhmuc/loaidaily"),
      ]);
      setAgencies(res.data || []);
      setQuanList(quan);
      setLoaiList(loai);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Lỗi không xác định";
      console.error("Lỗi:", message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  const filtered = agencies.filter((a) => {
    const matchSearch =
      !searchTerm ||
      a.TenDaiLy?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.TenQuan?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.Email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.DienThoai?.includes(searchTerm);
    const matchQuan = !filterQuan || String(a.MaQuan) === filterQuan;
    const matchLoai = !filterLoai || String(a.MaLoaiDaily) === filterLoai;
    return matchSearch && matchQuan && matchLoai;
  });
  const handleEdit = (a: DaiLy) => {
    setEditId(a.MaDaiLy);
    setEditData({
      tenDaiLy: a.TenDaiLy,
      loaiDaily: String(a.MaLoaiDaily),
      dienThoai: a.DienThoai || "",
      diaChi: a.DiaChi || "",
      maQuan: String(a.MaQuan),
      email: a.Email,
    });
  };
  const handleSave = async () => {
    if (!editId) return;
    try {
      await apiFetch(`/daily/capnhat/${editId}`, {
        method: "PUT",
        body: JSON.stringify({
          tenDaiLy: editData.tenDaiLy,
          loaiDaily: Number(editData.loaiDaily),
          dienThoai: editData.dienThoai,
          diaChi: editData.diaChi,
          maQuan: Number(editData.maQuan),
          email: editData.email,
        }),
      });
      setEditId(null);
      setMsg({ type: "success", text: "Cập nhật đại lý thành công!" });
      fetchData();
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/daily/xoa/${deleteId}`, { method: "DELETE" });
      setDeleteId(null);
      setDeleteName("");
      setMsg({ type: "success", text: "Xóa đại lý thành công!" });
      fetchData();
    } catch (e: any) {
      setDeleteId(null);
      setDeleteName("");
      setMsg({ type: "error", text: e.message });
    }
  };
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Danh sách đại lý</h1>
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
                    tenDaiLy: "Tên Đại Lý",
                    loai: "Loại Đại Lý",
                    quan: "Quận",
                    dienThoai: "Điện thoại",
                    email: "Email",
                    diaChi: "Địa chỉ",
                    ngayTiepNhan: "Ngày Tiếp Nhận",
                    tienNo: "Tiền Nợ",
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
          <span className="text-sm text-gray-500">
            {filtered.length === agencies.length
              ? `Tổng: ${agencies.length} đại lý`
              : `${filtered.length}/${agencies.length} đại lý`}
          </span>
        </div>
      </div>
      {msg.text && (
        <div
          className={`px-4 py-3 rounded-md text-sm ${msg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}
        >
          {msg.text}
        </div>
      )}
      {}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tìm kiếm
            </label>
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Tên đại lý, quận, email, SĐT..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lọc theo quận
            </label>
            <select
              value={filterQuan}
              onChange={(e) => setFilterQuan(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="">Tất cả quận</option>
              {quanList.map((q) => (
                <option key={q.MaQuan} value={q.MaQuan}>
                  {q.TenQuan}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lọc theo loại
            </label>
            <select
              value={filterLoai}
              onChange={(e) => setFilterLoai(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="">Tất cả loại</option>
              {loaiList.map((l) => (
                <option key={l.MaLoaiDaily} value={l.MaLoaiDaily}>
                  {l.LoaiDaily}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto w-full">
          {loading ? (
            <div className="p-8 text-center text-gray-500">
              <div className="animate-pulse space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 bg-gray-100 rounded"></div>
                ))}
              </div>
            </div>
          ) : (
            <table className="w-full text-left text-sm whitespace-nowrap table-auto">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  {visibleColumns.stt && (
                    <th className="px-4 py-3 font-semibold w-12">STT</th>
                  )}
                  {visibleColumns.tenDaiLy && (
                    <th className="px-4 py-3 font-semibold">Tên Đại Lý</th>
                  )}
                  {visibleColumns.loai && (
                    <th className="px-4 py-3 font-semibold">Loại</th>
                  )}
                  {visibleColumns.quan && (
                    <th className="px-4 py-3 font-semibold">Quận</th>
                  )}
                  {visibleColumns.dienThoai && (
                    <th className="px-4 py-3 font-semibold">Điện thoại</th>
                  )}
                  {visibleColumns.email && (
                    <th className="px-4 py-3 font-semibold">Email</th>
                  )}
                  {visibleColumns.diaChi && (
                    <th className="px-4 py-3 font-semibold">Địa chỉ</th>
                  )}
                  {visibleColumns.ngayTiepNhan && (
                    <th className="px-4 py-3 font-semibold">Ngày Tiếp Nhận</th>
                  )}
                  {visibleColumns.tienNo && (
                    <th className="px-4 py-3 font-semibold text-right">
                      Tiền Nợ (VNĐ)
                    </th>
                  )}
                  <th className="px-4 py-3 font-semibold w-24 text-center">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filtered.length > 0 ? (
                  filtered.map((agency, index) => (
                    <tr
                      key={agency.MaDaiLy}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      {visibleColumns.stt && (
                        <td className="px-4 py-4 text-gray-500">{index + 1}</td>
                      )}
                      {editId === agency.MaDaiLy ? (
                        <>
                          {visibleColumns.tenDaiLy && (
                            <td className="px-4 py-4">
                              <input
                                type="text"
                                value={editData.tenDaiLy}
                                onChange={(e) =>
                                  setEditData({
                                    ...editData,
                                    tenDaiLy: e.target.value,
                                  })
                                }
                                className="w-full rounded border border-gray-300 px-2 py-1 text-sm min-w-36"
                              />
                            </td>
                          )}
                          {visibleColumns.loai && (
                            <td className="px-4 py-4">
                              <select
                                value={editData.loaiDaily}
                                onChange={(e) =>
                                  setEditData({
                                    ...editData,
                                    loaiDaily: e.target.value,
                                  })
                                }
                                className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                              >
                                {loaiList.map((l) => (
                                  <option
                                    key={l.MaLoaiDaily}
                                    value={l.MaLoaiDaily}
                                  >
                                    {l.LoaiDaily}
                                  </option>
                                ))}
                              </select>
                            </td>
                          )}
                          {visibleColumns.quan && (
                            <td className="px-4 py-4">
                              <select
                                value={editData.maQuan}
                                onChange={(e) =>
                                  setEditData({
                                    ...editData,
                                    maQuan: e.target.value,
                                  })
                                }
                                className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                              >
                                {quanList.map((q) => (
                                  <option key={q.MaQuan} value={q.MaQuan}>
                                    {q.TenQuan}
                                  </option>
                                ))}
                              </select>
                            </td>
                          )}
                          {visibleColumns.dienThoai && (
                            <td className="px-4 py-4">
                              <input
                                type="text"
                                value={editData.dienThoai}
                                onChange={(e) =>
                                  setEditData({
                                    ...editData,
                                    dienThoai: e.target.value,
                                  })
                                }
                                className="w-full rounded border border-gray-300 px-2 py-1 text-sm min-w-28"
                              />
                            </td>
                          )}
                          {visibleColumns.email && (
                            <td className="px-4 py-4">
                              <input
                                type="email"
                                value={editData.email}
                                onChange={(e) =>
                                  setEditData({
                                    ...editData,
                                    email: e.target.value,
                                  })
                                }
                                className="w-full rounded border border-gray-300 px-2 py-1 text-sm min-w-36"
                              />
                            </td>
                          )}
                          {visibleColumns.diaChi && (
                            <td className="px-4 py-4">
                              <input
                                type="text"
                                value={editData.diaChi}
                                onChange={(e) =>
                                  setEditData({
                                    ...editData,
                                    diaChi: e.target.value,
                                  })
                                }
                                className="w-full rounded border border-gray-300 px-2 py-1 text-sm min-w-48"
                              />
                            </td>
                          )}
                          {visibleColumns.ngayTiepNhan && (
                            <td className="px-4 py-4 text-gray-500 text-xs">
                              {new Date(agency.NgayTiepNhan).toLocaleDateString(
                                "en-GB",
                              )}
                            </td>
                          )}
                          {visibleColumns.tienNo && (
                            <td className="px-4 py-4 text-right font-medium text-red-600">
                              {new Intl.NumberFormat("vi-VN").format(
                                agency.TienNo || 0,
                              )}
                            </td>
                          )}
                          <td className="px-4 py-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={handleSave}
                                className="p-1.5 rounded hover:bg-green-100 text-green-600 cursor-pointer"
                                title="Lưu"
                              >
                                <Check size={16} />
                              </button>
                              <button
                                onClick={() => setEditId(null)}
                                className="p-1.5 rounded hover:bg-gray-100 text-gray-500 cursor-pointer"
                                title="Hủy"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          {visibleColumns.tenDaiLy && (
                            <td className="px-4 py-4 font-medium text-indigo-600">
                              {agency.TenDaiLy}
                              <span className="text-xs text-gray-400 block font-normal">
                                Mã: {agency.MaDaiLy}
                              </span>
                            </td>
                          )}
                          {visibleColumns.loai && (
                            <td className="px-4 py-4">
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                                {agency.TenLoaiDaily}
                              </span>
                            </td>
                          )}
                          {visibleColumns.quan && (
                            <td className="px-4 py-4">{agency.TenQuan}</td>
                          )}
                          {visibleColumns.dienThoai && (
                            <td className="px-4 py-4">
                              {agency.DienThoai || "-"}
                            </td>
                          )}
                          {visibleColumns.email && (
                            <td className="px-4 py-4">{agency.Email}</td>
                          )}
                          {visibleColumns.diaChi && (
                            <td
                              className="px-4 py-4 max-w-[200px] truncate"
                              title={agency.DiaChi || ""}
                            >
                              {agency.DiaChi || "-"}
                            </td>
                          )}
                          {visibleColumns.ngayTiepNhan && (
                            <td className="px-4 py-4">
                              {new Date(agency.NgayTiepNhan).toLocaleDateString(
                                "en-GB",
                              )}
                            </td>
                          )}
                          {visibleColumns.tienNo && (
                            <td className="px-4 py-4 text-right font-medium text-red-600">
                              {new Intl.NumberFormat("vi-VN").format(
                                agency.TienNo || 0,
                              )}
                            </td>
                          )}
                          <td className="px-4 py-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              {user?.role !== "USER" && (
                                <button
                                  onClick={() => handleEdit(agency)}
                                  className="p-1.5 rounded hover:bg-blue-100 text-blue-600 cursor-pointer"
                                  title="Sửa"
                                >
                                  <Edit2 size={16} />
                                </button>
                              )}
                              {user?.role !== "USER" && Number(agency.TienNo || 0) === 0 && (
                                <button
                                  onClick={() => {
                                    setDeleteId(agency.MaDaiLy);
                                    setDeleteName(agency.TenDaiLy);
                                  }}
                                  className="p-1.5 rounded hover:bg-red-100 text-red-600 cursor-pointer"
                                  title="Xóa"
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
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      Không tìm thấy đại lý nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
      {}
      {deleteId !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <AlertCircle
                  className="text-red-500 shrink-0 mt-0.5"
                  size={20}
                />
                <div>
                  <h3 className="font-bold text-gray-900">Xóa đại lý?</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Bạn có chắc muốn xóa đại lý <strong>{deleteName}</strong>?{" "}
                    <span className="text-red-600 font-semibold block mt-1">
                      Cảnh báo: Hành động này sẽ xóa vĩnh viễn tất cả phiếu
                      xuất, phiếu thu và dữ liệu liên quan đến đại lý này.
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setDeleteId(null);
                    setDeleteName("");
                  }}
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
