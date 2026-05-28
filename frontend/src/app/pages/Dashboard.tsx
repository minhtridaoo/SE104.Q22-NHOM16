import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Users, Package, ShoppingCart, TrendingUp, ArrowUpRight, ArrowDownRight, UserPlus, FileOutput, FileInput, FileText } from "lucide-react";
import { useNavigate } from "react-router";
import { apiFetch } from "../../../utils/api";
import type { ThongKe } from "../../../types";

const PIE_COLORS = ['#4F46E5', '#7C3AED', '#2563EB', '#0891B2', '#059669', '#D97706', '#DC2626', '#9333EA'];

export function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<ThongKe>({ tongDaiLy: 0, tongMatHang: 0, phieuXuatThang: 0, doanhThuThang: 0 });
  const [loading, setLoading] = useState(true);
  const [doanhThuData, setDoanhThuData] = useState<any[]>([]);
  const [congNoData, setCongNoData] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch<ThongKe>('/giaodich/thongke');
        setStats(data);

        // Lấy báo cáo doanh thu tháng hiện tại (nếu có)
        const now = new Date();
        try {
          const dt = await apiFetch<any[]>(`/baocao/xem-doanhthu?thang=${now.getMonth() + 1}&nam=${now.getFullYear()}`);
          if (dt && dt.length > 0) {
            const formatted = dt.map(item => ({
              ...item,
              TongTriGia: Number(item.TongTriGia || 0),
              TiLe: Number(item.TiLe || 0)
            }));
            setDoanhThuData(formatted);
          }
        } catch { /* Chưa lập báo cáo tháng này */ }

        // Lấy báo cáo công nợ tháng hiện tại (nếu có)
        try {
          const cn = await apiFetch<any[]>(`/baocao/xem-congno?thang=${now.getMonth() + 1}&nam=${now.getFullYear()}`);
          if (cn && cn.length > 0) {
            const formatted = cn.map(item => ({
              ...item,
              NoDau: Number(item.NoDau || 0),
              PhatSinh: Number(item.PhatSinh || 0),
              NoCuoi: Number(item.NoCuoi || 0)
            }));
            setCongNoData(formatted);
          }
        } catch { /* Chưa lập báo cáo tháng này */ }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const statCards = [
    { label: "Tổng số đại lý", value: stats.tongDaiLy, icon: <Users className="text-blue-500" size={20} />, bg: "bg-blue-50", border: "border-blue-100" },
    { label: "Mặt hàng", value: stats.tongMatHang, icon: <Package className="text-purple-500" size={20} />, sub: "Đang kinh doanh", bg: "bg-purple-50", border: "border-purple-100" },
    { label: "Phiếu xuất tháng này", value: stats.phieuXuatThang, icon: <ShoppingCart className="text-orange-500" size={20} />, bg: "bg-orange-50", border: "border-orange-100" },
    { label: "Doanh thu tháng", value: new Intl.NumberFormat('vi-VN', { notation: 'compact' }).format(stats.doanhThuThang) + ' ₫', icon: <TrendingUp className="text-green-500" size={20} />, bg: "bg-green-50", border: "border-green-100" },
  ];

  const now = new Date();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tổng quan hệ thống</h1>
        <span className="text-sm text-gray-500">
          Tháng {now.getMonth() + 1}/{now.getFullYear()}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <button onClick={() => navigate('/agencies/new')} className="flex flex-col items-center justify-center p-6 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors">
          <UserPlus className="text-blue-600 mb-2" size={32} />
          <span className="font-semibold text-blue-900">Tiếp nhận đại lý</span>
        </button>
        <button onClick={() => navigate('/transactions/export')} className="flex flex-col items-center justify-center p-6 bg-orange-50 hover:bg-orange-100 rounded-lg border border-orange-200 transition-colors">
          <FileOutput className="text-orange-600 mb-2" size={32} />
          <span className="font-semibold text-orange-900">Lập phiếu xuất</span>
        </button>
        <button onClick={() => navigate('/transactions/receipt')} className="flex flex-col items-center justify-center p-6 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-colors">
          <FileInput className="text-green-600 mb-2" size={32} />
          <span className="font-semibold text-green-900">Lập phiếu thu</span>
        </button>
        <button onClick={() => navigate('/reports/sales')} className="flex flex-col items-center justify-center p-6 bg-purple-50 hover:bg-purple-100 rounded-lg border border-purple-200 transition-colors">
          <FileText className="text-purple-600 mb-2" size={32} />
          <span className="font-semibold text-purple-900">Báo cáo</span>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <div key={index} className={`${card.bg} p-6 rounded-lg shadow-sm border ${card.border} hover:shadow-md transition-all duration-200`}>
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-sm font-medium text-gray-500">{card.label}</h3>
              {card.icon}
            </div>
            <div className="text-2xl font-bold text-gray-900">{loading ? "..." : card.value}</div>
            {card.sub && <p className="text-xs text-gray-500 mt-1">{card.sub}</p>}
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Biểu đồ doanh thu */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            📊 Doanh thu theo đại lý
            <span className="text-sm font-normal text-gray-500 ml-2">Tháng {now.getMonth() + 1}/{now.getFullYear()}</span>
          </h3>
          {doanhThuData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={doanhThuData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="TenDaiLy" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(v: number) => [`${new Intl.NumberFormat('vi-VN').format(v)} ₫`, 'Doanh thu']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="TongTriGia" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
              <div className="text-center">
                <BarChart className="mx-auto mb-2 text-gray-300" />
                <p>Chưa có dữ liệu báo cáo doanh thu tháng này.</p>
                <p className="text-xs mt-1">Vào <strong>Báo cáo doanh số</strong> để lập báo cáo.</p>
              </div>
            </div>
          )}
        </div>

        {/* Biểu đồ tỷ lệ doanh thu (Pie chart) */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            🥧 Tỷ lệ doanh thu
            <span className="text-sm font-normal text-gray-500 ml-2">Tháng {now.getMonth() + 1}/{now.getFullYear()}</span>
          </h3>
          {doanhThuData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={doanhThuData}
                    dataKey="TongTriGia"
                    nameKey="TenDaiLy"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={50}
                    paddingAngle={2}
                    label={(props) => {
                      if (!props) return "";
                      const name = props.name || "";
                      const percentVal = props.percent ? (props.percent * 100).toFixed(1) : "0.0";
                      return `${name} (${percentVal}%)`;
                    }}
                    labelLine={true}
                  >
                    {doanhThuData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`${new Intl.NumberFormat('vi-VN').format(v)} ₫`, 'Doanh thu']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
              <div className="text-center">
                <p>Chưa có dữ liệu.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bảng công nợ */}
      {congNoData.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h3 className="font-semibold text-gray-900">
              📋 Tình hình công nợ
              <span className="text-sm font-normal text-gray-500 ml-2">Tháng {now.getMonth() + 1}/{now.getFullYear()}</span>
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 font-medium text-gray-500">Đại lý</th>
                  <th className="px-6 py-3 font-medium text-gray-500 text-right">Nợ đầu kỳ</th>
                  <th className="px-6 py-3 font-medium text-gray-500 text-right">Phát sinh</th>
                  <th className="px-6 py-3 font-medium text-gray-500 text-right">Nợ cuối kỳ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {congNoData.slice(0, 5).map((r: any, i: number) => (
                  <tr key={i} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-medium">{r.TenDaiLy}</td>
                    <td className="px-6 py-3 text-right">{new Intl.NumberFormat('vi-VN').format(r.NoDau)} ₫</td>
                    <td className={`px-6 py-3 text-right font-medium flex items-center justify-end gap-1 ${Number(r.PhatSinh) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {Number(r.PhatSinh) > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {Number(r.PhatSinh) > 0 ? '+' : ''}{new Intl.NumberFormat('vi-VN').format(r.PhatSinh)} ₫
                    </td>
                    <td className="px-6 py-3 text-right font-bold text-red-600">{new Intl.NumberFormat('vi-VN').format(r.NoCuoi)} ₫</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {congNoData.length > 5 && (
            <div className="px-6 py-3 text-center border-t bg-gray-50">
              <span className="text-xs text-gray-500">Hiển thị 5/{congNoData.length} đại lý • Xem đầy đủ tại Báo cáo công nợ</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
