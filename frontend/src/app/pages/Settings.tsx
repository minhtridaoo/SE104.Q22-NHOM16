import { useState, useEffect } from "react";
import { Edit2, Trash2, X, Check, Plus, AlertCircle } from "lucide-react";
import clsx from "clsx";
import { apiFetch } from "../../../utils/api";
function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="p-6">
          <div className="flex items-start gap-3 mb-4">
            <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
            <div>
              <h3 className="font-bold text-gray-900">{title}</h3>
              <p className="text-sm text-gray-500 mt-1">{message}</p>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Hủy
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
            >
              Xác nhận xóa
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
export function Settings() {
  const [activeTab, setActiveTab] = useState("loai-dai-ly");
  const tabs = [
    { id: "loai-dai-ly", label: "Loại đại lý" },
    { id: "mat-hang", label: "Mặt hàng" },
    { id: "don-vi-tinh", label: "Đơn vị tính" },
    { id: "so-luong", label: "Số lượng & Quận" },
    { id: "ty-le-don-gia", label: "Tỷ lệ đơn giá" },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Quy định</h1>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px px-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  "whitespace-nowrap py-4 px-4 border-b-2 font-medium text-sm transition-colors",
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300",
                )}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-6">
          {activeTab === "loai-dai-ly" && <AgencyTypeTab />}
          {activeTab === "so-luong" && <QuantityTab />}
          {activeTab === "mat-hang" && <ItemTab />}
          {activeTab === "don-vi-tinh" && <UnitTab />}
          {activeTab === "ty-le-don-gia" && <UnitPriceRatioTab />}
        </div>
      </div>
    </div>
  );
}
function AgencyTypeTab() {
  const [types, setTypes] = useState<any[]>([]);
  const [newName, setNewName] = useState("");
  const [newMoTa, setNewMoTa] = useState("");
  const [newMaxDebt, setNewMaxDebt] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState({
    loaiDaily: "",
    moTa: "",
    noToiDa: "",
  });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const fetchData = async () => {
    try {
      const d = await apiFetch<any[]>("/danhmuc/loaidaily");
      setTypes(d);
    } catch (e: any) {
      console.error(e);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  const handleAdd = async () => {
    if (!newName || !newMaxDebt) return;
    try {
      await apiFetch("/danhmuc/loaidaily/them", {
        method: "POST",
        body: JSON.stringify({
          loaiDaily: newName,
          moTa: newMoTa || "",
          noToiDa: Number(newMaxDebt),
        }),
      });
      setNewName("");
      setNewMoTa("");
      setNewMaxDebt("");
      setMsg({ type: "success", text: "Thêm thành công!" });
      fetchData();
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  const handleUpdate = async (id: number) => {
    try {
      await apiFetch(`/danhmuc/loaidaily/capnhat/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          loaiDaily: editData.loaiDaily,
          moTa: editData.moTa,
          noToiDa: Number(editData.noToiDa),
        }),
      });
      setEditId(null);
      setMsg({ type: "success", text: "Cập nhật thành công!" });
      fetchData();
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/danhmuc/loaidaily/xoa/${deleteId}`, {
        method: "DELETE",
      });
      setDeleteId(null);
      setMsg({ type: "success", text: "Xóa thành công!" });
      fetchData();
    } catch (e: any) {
      setDeleteId(null);
      setMsg({ type: "error", text: e.message });
    }
  };
  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-900">
        Danh sách loại đại lý ({types.length})
      </h3>
      {msg.text && (
        <div
          className={`px-3 py-2 rounded text-sm ${msg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
        >
          {msg.text}
        </div>
      )}
      <div className="flex items-end gap-4 max-w-3xl">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tên loại
          </label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="VD: Loại 3"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mô tả
          </label>
          <input
            type="text"
            value={newMoTa}
            onChange={(e) => setNewMoTa(e.target.value)}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="Mô tả"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nợ tối đa
          </label>
          <input
            type="number"
            value={newMaxDebt}
            onChange={(e) => setNewMaxDebt(e.target.value)}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="20000000"
          />
        </div>
        <button
          onClick={handleAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm h-[38px] flex items-center gap-1.5"
        >
          <Plus size={16} />
          Thêm
        </button>
      </div>
      <div className="border border-gray-200 rounded-md overflow-hidden mt-4">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 font-medium w-16">STT</th>
              <th className="px-6 py-3 font-medium">Tên loại</th>
              <th className="px-6 py-3 font-medium">Mô tả</th>
              <th className="px-6 py-3 font-medium">Nợ tối đa</th>
              <th className="px-6 py-3 font-medium w-24 text-center">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {types.map((t: any, i: number) => (
              <tr key={t.MaLoaiDaily} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-gray-500">{i + 1}</td>
                {editId === t.MaLoaiDaily ? (
                  <>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={editData.loaiDaily}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            loaiDaily: e.target.value,
                          })
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={editData.moTa}
                        onChange={(e) =>
                          setEditData({ ...editData, moTa: e.target.value })
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="number"
                        value={editData.noToiDa}
                        onChange={(e) =>
                          setEditData({ ...editData, noToiDa: e.target.value })
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleUpdate(t.MaLoaiDaily)}
                          className="p-1.5 rounded hover:bg-green-100 text-green-600"
                          title="Lưu"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={() => setEditId(null)}
                          className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
                          title="Hủy"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-6 py-4">{t.LoaiDaily}</td>
                    <td className="px-6 py-4 text-gray-500">{t.MoTa}</td>
                    <td className="px-6 py-4">
                      {new Intl.NumberFormat("vi-VN").format(t.NoToiDa)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setEditId(t.MaLoaiDaily);
                            setEditData({
                              loaiDaily: t.LoaiDaily,
                              moTa: t.MoTa,
                              noToiDa: String(t.NoToiDa),
                            });
                          }}
                          className="p-1.5 rounded hover:bg-blue-100 text-blue-600"
                          title="Sửa"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteId(t.MaLoaiDaily)}
                          className="p-1.5 rounded hover:bg-red-100 text-red-600"
                          title="Xóa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={deleteId !== null}
        title="Xóa loại đại lý?"
        message="Bạn có chắc muốn xóa loại đại lý này? Không thể xóa nếu đang có đại lý thuộc loại này."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
function UnitTab() {
  const [units, setUnits] = useState<any[]>([]);
  const [newName, setNewName] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const fetchData = async () => {
    try {
      setUnits(await apiFetch<any[]>("/danhmuc/dvt"));
    } catch (e: any) {
      console.error(e);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  const handleAdd = async () => {
    if (!newName) return;
    try {
      await apiFetch("/danhmuc/dvt/them", {
        method: "POST",
        body: JSON.stringify({ tenDVT: newName }),
      });
      setNewName("");
      setMsg({ type: "success", text: "Thêm thành công!" });
      fetchData();
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  const handleUpdate = async (id: number) => {
    try {
      await apiFetch(`/danhmuc/dvt/capnhat/${id}`, {
        method: "PUT",
        body: JSON.stringify({ tenDVT: editName }),
      });
      setEditId(null);
      setMsg({ type: "success", text: "Cập nhật thành công!" });
      fetchData();
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/danhmuc/dvt/xoa/${deleteId}`, { method: "DELETE" });
      setDeleteId(null);
      setMsg({ type: "success", text: "Xóa thành công!" });
      fetchData();
    } catch (e: any) {
      setDeleteId(null);
      setMsg({ type: "error", text: e.message });
    }
  };
  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-900">
        Danh sách đơn vị tính ({units.length})
      </h3>
      {msg.text && (
        <div
          className={`px-3 py-2 rounded text-sm ${msg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
        >
          {msg.text}
        </div>
      )}
      <div className="flex items-end gap-4 max-w-sm">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tên ĐVT
          </label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="VD: Kg"
          />
        </div>
        <button
          onClick={handleAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm h-[38px] flex items-center gap-1.5"
        >
          <Plus size={16} />
          Thêm
        </button>
      </div>
      <div className="border border-gray-200 rounded-md overflow-hidden mt-4">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 font-medium w-16">STT</th>
              <th className="px-6 py-3 font-medium">Tên ĐVT</th>
              <th className="px-6 py-3 font-medium w-24 text-center">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {units.map((u: any, i: number) => (
              <tr key={u.MaDVT} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-gray-500">{i + 1}</td>
                {editId === u.MaDVT ? (
                  <>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleUpdate(u.MaDVT)}
                          className="p-1.5 rounded hover:bg-green-100 text-green-600"
                          title="Lưu"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={() => setEditId(null)}
                          className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
                          title="Hủy"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-6 py-4">{u.TenDVT}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setEditId(u.MaDVT);
                            setEditName(u.TenDVT);
                          }}
                          className="p-1.5 rounded hover:bg-blue-100 text-blue-600"
                          title="Sửa"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteId(u.MaDVT)}
                          className="p-1.5 rounded hover:bg-red-100 text-red-600"
                          title="Xóa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={deleteId !== null}
        title="Xóa đơn vị tính?"
        message="Không thể xóa nếu ĐVT đang được sử dụng bởi mặt hàng."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
function ItemTab() {
  const [items, setItems] = useState<any[]>([]);
  const [dvts, setDvts] = useState<any[]>([]);
  const [newName, setNewName] = useState("");
  const [newDVT, setNewDVT] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState({ tenMatHang: "", maDVT: "" });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const fetchData = async () => {
    try {
      const [it, dv] = await Promise.all([
        apiFetch<any[]>("/danhmuc/mathang"),
        apiFetch<any[]>("/danhmuc/dvt"),
      ]);
      setItems(it);
      setDvts(dv);
      if (dv.length > 0 && !newDVT) setNewDVT(String(dv[0].MaDVT));
    } catch (e: any) {
      console.error(e);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  const handleAdd = async () => {
    if (!newName || !newDVT) return;
    try {
      await apiFetch("/danhmuc/mathang/them", {
        method: "POST",
        body: JSON.stringify({ tenMatHang: newName, maDVT: Number(newDVT) }),
      });
      setNewName("");
      setMsg({ type: "success", text: "Thêm thành công!" });
      fetchData();
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  const handleUpdate = async (id: number) => {
    try {
      await apiFetch(`/danhmuc/mathang/capnhat/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          tenMatHang: editData.tenMatHang,
          maDVT: Number(editData.maDVT),
        }),
      });
      setEditId(null);
      setMsg({ type: "success", text: "Cập nhật thành công!" });
      fetchData();
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/danhmuc/mathang/xoa/${deleteId}`, { method: "DELETE" });
      setDeleteId(null);
      setMsg({ type: "success", text: "Xóa thành công!" });
      fetchData();
    } catch (e: any) {
      setDeleteId(null);
      setMsg({ type: "error", text: e.message });
    }
  };
  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-900">
        Danh sách mặt hàng ({items.length})
      </h3>
      {msg.text && (
        <div
          className={`px-3 py-2 rounded text-sm ${msg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
        >
          {msg.text}
        </div>
      )}
      <div className="flex items-end gap-4 max-w-2xl">
        <div className="flex-[2]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tên mặt hàng
          </label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="VD: Gạo ST25"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Đơn vị tính
          </label>
          <select
            value={newDVT}
            onChange={(e) => setNewDVT(e.target.value)}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            {dvts.map((d: any) => (
              <option key={d.MaDVT} value={d.MaDVT}>
                {d.TenDVT}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={handleAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm h-[38px] flex items-center gap-1.5"
        >
          <Plus size={16} />
          Thêm
        </button>
      </div>
      <div className="border border-gray-200 rounded-md overflow-hidden mt-4">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 font-medium w-16">STT</th>
              <th className="px-6 py-3 font-medium">Tên mặt hàng</th>
              <th className="px-6 py-3 font-medium">ĐVT</th>
              <th className="px-6 py-3 font-medium text-right">Tồn kho</th>
              <th className="px-6 py-3 font-medium w-24 text-center">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((it: any, i: number) => (
              <tr key={it.MaMatHang} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-gray-500">{i + 1}</td>
                {editId === it.MaMatHang ? (
                  <>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={editData.tenMatHang}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            tenMatHang: e.target.value,
                          })
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={editData.maDVT}
                        onChange={(e) =>
                          setEditData({ ...editData, maDVT: e.target.value })
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                      >
                        {dvts.map((d: any) => (
                          <option key={d.MaDVT} value={d.MaDVT}>
                            {d.TenDVT}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">{it.SoLuongHang}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleUpdate(it.MaMatHang)}
                          className="p-1.5 rounded hover:bg-green-100 text-green-600"
                          title="Lưu"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={() => setEditId(null)}
                          className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
                          title="Hủy"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-6 py-4 font-medium">{it.TenMatHang}</td>
                    <td className="px-6 py-4">{it.TenDVT}</td>
                    <td className="px-6 py-4 text-right">{it.SoLuongHang}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setEditId(it.MaMatHang);
                            setEditData({
                              tenMatHang: it.TenMatHang,
                              maDVT: String(it.MaDVT),
                            });
                          }}
                          className="p-1.5 rounded hover:bg-blue-100 text-blue-600"
                          title="Sửa"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteId(it.MaMatHang)}
                          className="p-1.5 rounded hover:bg-red-100 text-red-600"
                          title="Xóa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={deleteId !== null}
        title="Xóa mặt hàng?"
        message="Không thể xóa nếu mặt hàng đang có trong phiếu nhập/xuất."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
function UnitPriceRatioTab() {
  const [thamSo, setThamSo] = useState<any[]>([]);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const fetchData = async () => {
    try {
      setThamSo(await apiFetch<any[]>("/thamso"));
    } catch (e: any) {
      console.error(e);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  const tyLeXuat = thamSo.find((t) => t.TenThamSo === "TyLeXuat");
  const [ratio, setRatio] = useState("");
  useEffect(() => {
    if (tyLeXuat) setRatio(String(Number(tyLeXuat.GiaTri) * 100));
  }, [tyLeXuat]);
  const handleSave = async () => {
    if (Number(ratio) < 100) {
      setMsg({ type: "error", text: "Tỷ lệ xuất phải >= 100%" });
      return;
    }
    try {
      await apiFetch("/thamso/capnhat", {
        method: "PUT",
        body: JSON.stringify({
          tenThamSo: "TyLeXuat",
          giaTri: Number(ratio) / 100,
        }),
      });
      setMsg({ type: "success", text: "Cập nhật thành công!" });
      fetchData();
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-900">
        Quy định tỷ lệ tính đơn giá xuất
      </h3>
      <p className="text-sm text-gray-500">
        Đơn giá xuất = Đơn giá nhập × Tỷ lệ
      </p>
      {msg.text && (
        <div
          className={`px-3 py-2 rounded text-sm ${msg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
        >
          {msg.text}
        </div>
      )}
      <div className="flex items-center gap-4 max-w-xl bg-gray-50 p-6 rounded-lg border">
        <label className="text-sm font-medium text-gray-700">Tỷ lệ (%) =</label>
        <input
          type="number"
          value={ratio}
          onChange={(e) => setRatio(e.target.value)}
          className="w-24 rounded-md border border-gray-300 px-3 py-2 text-center text-blue-600 font-semibold"
        />
        <button
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium text-sm"
        >
          Lưu
        </button>
      </div>
      <div className="mt-4 text-sm text-gray-600 p-4 bg-blue-50 border border-blue-100 rounded-md inline-block">
        <strong>Ví dụ:</strong> Nếu tỷ lệ là {ratio || 102}%, đơn giá nhập
        100.000đ thì đơn giá xuất ={" "}
        {new Intl.NumberFormat("vi-VN").format(
          (100000 * (Number(ratio) || 102)) / 100,
        )}
        đ
      </div>
    </div>
  );
}
function QuantityTab() {
  const [quanList, setQuanList] = useState<any[]>([]);
  const [thamSo, setThamSo] = useState<any[]>([]);
  const [newQuan, setNewQuan] = useState("");
  const [soDL, setSoDL] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const fetchData = async () => {
    try {
      const [q, t] = await Promise.all([
        apiFetch<any[]>("/danhmuc/quan"),
        apiFetch<any[]>("/thamso"),
      ]);
      setQuanList(q);
      setThamSo(t);
      const s = t.find((x: any) => x.TenThamSo === "SoDailyToiDa");
      if (s) setSoDL(String(s.GiaTri));
    } catch (e: any) {
      console.error(e);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  const handleUpdateSoDL = async () => {
    try {
      await apiFetch("/thamso/capnhat", {
        method: "PUT",
        body: JSON.stringify({
          tenThamSo: "SoDailyToiDa",
          giaTri: Number(soDL),
        }),
      });
      setMsg({ type: "success", text: "Cập nhật thành công!" });
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  const handleAddQuan = async () => {
    if (!newQuan) return;
    try {
      await apiFetch("/danhmuc/quan/them", {
        method: "POST",
        body: JSON.stringify({ tenQuan: newQuan }),
      });
      setNewQuan("");
      setMsg({ type: "success", text: "Thêm quận thành công!" });
      fetchData();
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  const handleUpdateQuan = async (id: number) => {
    try {
      await apiFetch(`/danhmuc/quan/capnhat/${id}`, {
        method: "PUT",
        body: JSON.stringify({ tenQuan: editName }),
      });
      setEditId(null);
      setMsg({ type: "success", text: "Cập nhật thành công!" });
      fetchData();
    } catch (e: any) {
      setMsg({ type: "error", text: e.message });
    }
  };
  const handleDeleteQuan = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/danhmuc/quan/xoa/${deleteId}`, { method: "DELETE" });
      setDeleteId(null);
      setMsg({ type: "success", text: "Xóa quận thành công!" });
      fetchData();
    } catch (e: any) {
      setDeleteId(null);
      setMsg({ type: "error", text: e.message });
    }
  };
  return (
    <div className="space-y-8">
      {msg.text && (
        <div
          className={`px-3 py-2 rounded text-sm ${msg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
        >
          {msg.text}
        </div>
      )}
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">
          Số lượng đại lý tối đa / quận
        </h3>
        <div className="flex items-center gap-4">
          <label className="text-sm text-gray-700">Tối đa:</label>
          <input
            type="number"
            value={soDL}
            onChange={(e) => setSoDL(e.target.value)}
            className="w-24 rounded-md border border-gray-300 px-3 py-1.5 text-sm text-center"
          />
          <button
            onClick={handleUpdateSoDL}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md font-medium text-sm"
          >
            Cập nhật
          </button>
        </div>
      </div>
      <div className="space-y-4 pt-4 border-t">
        <h3 className="font-semibold text-gray-900">
          Danh sách quận ({quanList.length})
        </h3>
        <div className="flex items-end gap-4 max-w-sm">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên quận
            </label>
            <input
              type="text"
              value={newQuan}
              onChange={(e) => setNewQuan(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            onClick={handleAddQuan}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm h-[38px] flex items-center gap-1.5"
          >
            <Plus size={16} />
            Thêm
          </button>
        </div>
        <div className="border border-gray-200 rounded-md overflow-hidden mt-4">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 font-medium w-16">STT</th>
                <th className="px-6 py-3 font-medium">Tên quận</th>
                <th className="px-6 py-3 font-medium w-24 text-center">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {quanList.map((q: any, i: number) => (
                <tr key={q.MaQuan} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">{i + 1}</td>
                  {editId === q.MaQuan ? (
                    <>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleUpdateQuan(q.MaQuan)}
                            className="p-1.5 rounded hover:bg-green-100 text-green-600"
                            title="Lưu"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            onClick={() => setEditId(null)}
                            className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
                            title="Hủy"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-6 py-4">{q.TenQuan}</td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => {
                              setEditId(q.MaQuan);
                              setEditName(q.TenQuan);
                            }}
                            className="p-1.5 rounded hover:bg-blue-100 text-blue-600"
                            title="Sửa"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => setDeleteId(q.MaQuan)}
                            className="p-1.5 rounded hover:bg-red-100 text-red-600"
                            title="Xóa"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ConfirmDialog
        open={deleteId !== null}
        title="Xóa quận?"
        message="Không thể xóa nếu quận đang có đại lý."
        onConfirm={handleDeleteQuan}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
