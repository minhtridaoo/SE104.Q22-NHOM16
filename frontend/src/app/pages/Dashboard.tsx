import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Users, Package, ShoppingCart, TrendingUp } from "lucide-react";
import { apiFetch } from "../../../utils/api";

export function Dashboard() {
  const [stats, setStats] = useState({ tongDaiLy: 0, tongMatHang: 0, phieuXuatThang: 0, doanhThuThang: 0 });

  useEffect(() => {
    (async () => {
      try { const data = await apiFetch<any>('/giaodich/thongke'); setStats(data); } catch (err) { console.error(err); }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Tổng quan hệ thống</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"><div className="flex items-center justify-between pb-4"><h3 className="text-sm font-medium text-gray-500">Tổng số đại lý</h3><Users className="text-blue-500" size={20} /></div><div className="text-2xl font-bold">{stats.tongDaiLy}</div></div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"><div className="flex items-center justify-between pb-4"><h3 className="text-sm font-medium text-gray-500">Mặt hàng</h3><Package className="text-purple-500" size={20} /></div><div className="text-2xl font-bold">{stats.tongMatHang}</div><p className="text-xs text-gray-500 mt-1">Đang kinh doanh</p></div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"><div className="flex items-center justify-between pb-4"><h3 className="text-sm font-medium text-gray-500">Phiếu xuất tháng này</h3><ShoppingCart className="text-orange-500" size={20} /></div><div className="text-2xl font-bold">{stats.phieuXuatThang}</div></div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"><div className="flex items-center justify-between pb-4"><h3 className="text-sm font-medium text-gray-500">Doanh thu tháng</h3><TrendingUp className="text-green-500" size={20} /></div><div className="text-2xl font-bold">{new Intl.NumberFormat('vi-VN', { notation: 'compact' }).format(stats.doanhThuThang)} ₫</div></div>
      </div>
    </div>
  );
}
