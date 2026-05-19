import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Users, Package, ShoppingCart, TrendingUp } from "lucide-react";
import { apiFetch } from "../../../utils/api";
import type { ThongKe } from "../../../types";

export function Dashboard() {
  const [stats, setStats] = useState<ThongKe>({ tongDaiLy: 0, tongMatHang: 0, phieuXuatThang: 0, doanhThuThang: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch<ThongKe>('/giaodich/thongke');
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const statCards = [
    { label: "Tổng số đại lý", value: stats.tongDaiLy, icon: <Users className="text-blue-500" size={20} />, color: "blue" },
    { label: "Mặt hàng", value: stats.tongMatHang, icon: <Package className="text-purple-500" size={20} />, sub: "Đang kinh doanh", color: "purple" },
    { label: "Phiếu xuất tháng này", value: stats.phieuXuatThang, icon: <ShoppingCart className="text-orange-500" size={20} />, color: "orange" },
    { label: "Doanh thu tháng", value: new Intl.NumberFormat('vi-VN', { notation: 'compact' }).format(stats.doanhThuThang) + ' ₫', icon: <TrendingUp className="text-green-500" size={20} />, color: "green" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Tổng quan hệ thống</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-sm font-medium text-gray-500">{card.label}</h3>
              {card.icon}
            </div>
            <div className="text-2xl font-bold">{loading ? "..." : card.value}</div>
            {card.sub && <p className="text-xs text-gray-500 mt-1">{card.sub}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
