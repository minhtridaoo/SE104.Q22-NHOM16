import { useState, useEffect } from "react";
import { Clock, User, ShieldAlert, FileText, Search } from "lucide-react";
import { apiFetch } from "../../../utils/api";
export function ActivityLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<any[]>("/baocao/nhatky");
      setLogs(data || []);
      setFilteredLogs(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchLogs();
  }, []);
  useEffect(() => {
    let result = logs;
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (log) =>
          log.TenDangNhap.toLowerCase().includes(term) ||
          log.HanhDong.toLowerCase().includes(term) ||
          (log.ChiTiet && log.ChiTiet.toLowerCase().includes(term)),
      );
    }
    if (actionFilter !== "ALL") {
      result = result.filter((log) => log.HanhDong === actionFilter);
    }
    setFilteredLogs(result);
  }, [searchTerm, actionFilter, logs]);
  const uniqueActions = Array.from(new Set(logs.map((l) => l.HanhDong)));
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Nhật Ký Hoạt Động</h1>
        <button
          onClick={fetchLogs}
          disabled={loading}
          className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded hover:bg-indigo-100 font-medium transition-colors"
        >
          {loading ? "Đang tải..." : "Làm mới nhật ký"}
        </button>
      </div>
      {}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Tìm kiếm theo tài khoản, hành động, chi tiết..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-md border border-gray-300 pl-10 pr-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
        </div>
        <div className="w-full sm:w-64">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">Tất cả hành động</option>
            {uniqueActions.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>
        </div>
      </div>
      {}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500 text-sm">
            Đang tải nhật ký hoạt động...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">
            Không tìm thấy ghi nhận nhật ký nào.
          </div>
        ) : (
          <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
            {filteredLogs.map((log) => (
              <div
                key={log.MaLog}
                className="p-4 hover:bg-gray-50 transition-colors flex gap-4 items-start"
              >
                <div className="mt-0.5 rounded-full p-2 bg-gray-100 text-gray-600 shrink-0">
                  {log.HanhDong.includes("Xóa") ? (
                    <ShieldAlert size={18} className="text-red-500" />
                  ) : log.HanhDong.includes("Thay đổi") ||
                    log.HanhDong.includes("Cập nhật") ? (
                    <FileText size={18} className="text-amber-500" />
                  ) : (
                    <Clock size={18} className="text-blue-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900 flex items-center gap-1">
                        <User size={14} className="text-gray-400" />{" "}
                        {log.TenDangNhap}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                        {log.HanhDong}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 font-medium">
                      {new Date(log.ThoiGian).toLocaleString("vi-VN")}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{log.ChiTiet}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
