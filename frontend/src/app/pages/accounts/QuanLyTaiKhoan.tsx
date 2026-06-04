import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../../utils/api";
import { Plus, Trash2, KeyRound } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

interface Account {
  MaTaiKhoan: number;
  TenDangNhap: string;
  Quyen: string;
}

export function QuanLyTaiKhoan() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  
  const [showModal, setShowModal] = useState(false);
  const [modalMsg, setModalMsg] = useState({ type: "", text: "" });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ tenDangNhap: "", matKhau: "", quyen: "USER" });

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<any>("/taikhoan");
      setAccounts(res.data || []);
    } catch (error: any) {
      setMsg({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalMsg({ type: "", text: "" });
    if (formData.tenDangNhap.length < 4 || formData.matKhau.length < 4) {
      setModalMsg({ type: "error", text: "Tên đăng nhập và mật khẩu phải có từ 4 ký tự trở lên" });
      return;
    }
    try {
      await apiFetch("/taikhoan/them", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      setMsg({ type: "success", text: "Tạo tài khoản thành công!" });
      setShowModal(false);
      setFormData({ tenDangNhap: "", matKhau: "", quyen: "USER" });
      fetchAccounts();
    } catch (error: any) {
      setModalMsg({ type: "error", text: error.message });
    }
  };

  const confirmDelete = async () => {
    if (deleteId === null) return;
    try {
      await apiFetch(`/taikhoan/xoa/${deleteId}`, { method: "DELETE" });
      setMsg({ type: "success", text: "Xóa tài khoản thành công!" });
      setDeleteId(null);
      fetchAccounts();
    } catch (error: any) {
      setMsg({ type: "error", text: error.message });
      setDeleteId(null);
    }
  };

  const canDelete = (accQuyen: string) => {
    if (accQuyen === "BOSS") return false;
    if (accQuyen === "ADMIN" && user?.role !== "BOSS") return false;
    return true;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <KeyRound className="text-blue-600" />
          Quản lý tài khoản
        </h1>
        <button
          onClick={() => {
            setShowModal(true);
            setModalMsg({ type: "", text: "" });
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium"
        >
          <Plus size={18} /> Thêm tài khoản
        </button>
      </div>

      {msg.text && (
        <div className={`px-4 py-3 rounded-md text-sm ${msg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
          {msg.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Đang tải danh sách tài khoản...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 font-medium w-16">STT</th>
                <th className="px-6 py-3 font-medium">Tên Đăng Nhập</th>
                <th className="px-6 py-3 font-medium">Quyền</th>
                <th className="px-6 py-3 font-medium w-24 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {accounts.map((acc, index) => (
                <tr key={acc.MaTaiKhoan} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{acc.TenDangNhap}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${acc.Quyen === "ADMIN" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"}`}>
                      {acc.Quyen === "BOSS" ? "Sếp tổng" : acc.Quyen === "ADMIN" ? "Quản trị viên" : "Nhân viên"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {!canDelete(acc.Quyen) ? (
                      <span className="text-gray-400 text-xs italic">Không thể xóa</span>
                    ) : (
                      <button
                        onClick={() => setDeleteId(acc.MaTaiKhoan)}
                        className="p-1.5 rounded hover:bg-red-100 text-red-600"
                        title="Xóa tài khoản"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {accounts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">Chưa có dữ liệu</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="px-6 py-4 border-b bg-gray-50">
              <h2 className="text-lg font-bold text-gray-900">Thêm tài khoản mới</h2>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {modalMsg.text && (
                <div className={`px-4 py-3 rounded-md text-sm ${modalMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
                  {modalMsg.text}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên đăng nhập</label>
                <input
                  type="text"
                  required
                  value={formData.tenDangNhap}
                  onChange={(e) => setFormData({ ...formData, tenDangNhap: e.target.value })}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Nhập tên đăng nhập"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
                <input
                  type="password"
                  required
                  value={formData.matKhau}
                  onChange={(e) => setFormData({ ...formData, matKhau: e.target.value })}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Tối thiểu 4 ký tự"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quyền</label>
                <select
                  value={formData.quyen}
                  onChange={(e) => setFormData({ ...formData, quyen: e.target.value })}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="USER">Nhân viên</option>
                  {user?.role === "BOSS" && <option value="ADMIN">Quản trị viên</option>}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Tạo tài khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="p-6">
              <h3 className="font-bold text-gray-900 mb-2">
                Xác nhận xóa tài khoản
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Bạn có chắc chắn muốn xóa tài khoản này không? Hành động này không thể hoàn tác.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  onClick={confirmDelete}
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
