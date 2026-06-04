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
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [formError, setFormError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formData, setFormData] = useState({
    tenDangNhap: "",
    matKhau: "",
    quyen: "USER",
  });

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
    setMsg({ type: "", text: "" });
    setFormError("");
    setSubmitting(true);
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
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const account = accounts.find((item) => item.MaTaiKhoan === id) || null;
    setSelectedAccount(account);
    setDeleteError("");
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedAccount) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await apiFetch(`/taikhoan/xoa/${selectedAccount.MaTaiKhoan}`, {
        method: "DELETE",
      });
      setMsg({ type: "success", text: "Xóa tài khoản thành công!" });
      setShowDeleteModal(false);
      setSelectedAccount(null);
      fetchAccounts();
    } catch (error: any) {
      setDeleteError(error.message);
    } finally {
      setDeleting(false);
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
            setFormError("");
            setShowModal(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium"
        >
          <Plus size={18} /> Thêm tài khoản
        </button>
      </div>

      {msg.text && (
        <div
          className={`px-4 py-3 rounded-md text-sm ${msg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}
        >
          {msg.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">
            Đang tải danh sách tài khoản...
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 font-medium w-16">STT</th>
                <th className="px-6 py-3 font-medium">Tên Đăng Nhập</th>
                <th className="px-6 py-3 font-medium">Quyền</th>
                <th className="px-6 py-3 font-medium w-24 text-center">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {accounts.map((acc, index) => (
                <tr key={acc.MaTaiKhoan} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {acc.TenDangNhap}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${acc.Quyen === "ADMIN" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"}`}
                    >
                      {acc.Quyen === "BOSS"
                        ? "Sếp tổng"
                        : acc.Quyen === "ADMIN"
                          ? "Quản trị viên"
                          : "Nhân viên"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {!canDelete(acc.Quyen) ? (
                      <span className="text-gray-400 text-xs italic">
                        Không thể xóa
                      </span>
                    ) : (
                      <button
                        onClick={() => handleDelete(acc.MaTaiKhoan)}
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
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    Chưa có dữ liệu
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b bg-gray-50">
              <h2 className="text-lg font-bold text-gray-900">
                Thêm tài khoản mới
              </h2>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên đăng nhập
                </label>
                <input
                  type="text"
                  required
                  value={formData.tenDangNhap}
                  onChange={(e) =>
                    setFormData({ ...formData, tenDangNhap: e.target.value })
                  }
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Nhập tên đăng nhập"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={formData.matKhau}
                  onChange={(e) =>
                    setFormData({ ...formData, matKhau: e.target.value })
                  }
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Tối thiểu 4 ký tự"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Mật khẩu phải có ít nhất 4 ký tự.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quyền
                </label>
                <select
                  value={formData.quyen}
                  onChange={(e) =>
                    setFormData({ ...formData, quyen: e.target.value })
                  }
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="USER">Nhân viên</option>
                  {user?.role === "BOSS" && (
                    <option value="ADMIN">Quản trị viên</option>
                  )}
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
                  disabled={submitting}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  {submitting ? "Đang tạo..." : "Tạo tài khoản"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden">
            <div className="border-b bg-red-50 px-6 py-4">
              <h2 className="text-lg font-bold text-red-700">
                Xác nhận xóa tài khoản
              </h2>
            </div>
            <div className="space-y-4 px-6 py-5">
              <p className="text-sm text-gray-700">
                Bạn có chắc chắn muốn xóa tài khoản{" "}
                <span className="font-semibold">
                  {selectedAccount?.TenDangNhap}
                </span>{" "}
                không?
              </p>
              {deleteError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {deleteError}
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedAccount(null);
                    setDeleteError("");
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  disabled={deleting}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {deleting ? "Đang xóa..." : "Xóa tài khoản"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
