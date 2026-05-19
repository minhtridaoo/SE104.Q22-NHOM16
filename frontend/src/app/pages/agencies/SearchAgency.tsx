import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { apiFetch } from "../../../../utils/api";
import type { DaiLy, ApiListResponse } from "../../../../types";

export function SearchAgency() {
  const [agencies, setAgencies] = useState<DaiLy[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await apiFetch<ApiListResponse<DaiLy>>('/daily/danhsach');
        setAgencies(res.data || []);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Lỗi không xác định";
        console.error("Lỗi:", message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = agencies.filter(a =>
    a.TenDaiLy?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.TenQuan?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.Email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Danh sách đại lý</h1>
        <span className="text-sm text-gray-500">Tổng: {agencies.length} đại lý</span>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tìm kiếm</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Nhập tên đại lý, quận, hoặc email..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500">
              <div className="animate-pulse space-y-3">
                {[1,2,3].map(i => (
                  <div key={i} className="h-10 bg-gray-100 rounded"></div>
                ))}
              </div>
            </div>
          ) : (
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-6 py-3 font-semibold w-16">STT</th>
                  <th className="px-6 py-3 font-semibold">Tên Đại Lý</th>
                  <th className="px-6 py-3 font-semibold">Loại</th>
                  <th className="px-6 py-3 font-semibold">Quận</th>
                  <th className="px-6 py-3 font-semibold">Điện thoại</th>
                  <th className="px-6 py-3 font-semibold">Email</th>
                  <th className="px-6 py-3 font-semibold text-right">Tiền Nợ (VNĐ)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filtered.length > 0 ? filtered.map((agency, index) => (
                  <tr key={agency.MaDaiLy} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                    <td className="px-6 py-4 font-medium text-indigo-600">
                      {agency.TenDaiLy}
                      <span className="text-xs text-gray-400 block font-normal">Mã: {agency.MaDaiLy}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        {agency.TenLoaiDaily}
                      </span>
                    </td>
                    <td className="px-6 py-4">{agency.TenQuan}</td>
                    <td className="px-6 py-4">{agency.DienThoai || '-'}</td>
                    <td className="px-6 py-4">{agency.Email}</td>
                    <td className="px-6 py-4 text-right font-medium text-red-600">
                      {new Intl.NumberFormat('vi-VN').format(agency.TienNo || 0)}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">Không tìm thấy đại lý nào.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
