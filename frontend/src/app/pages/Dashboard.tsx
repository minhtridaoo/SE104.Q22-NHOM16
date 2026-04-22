import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Users, Package, ShoppingCart, TrendingUp } from "lucide-react";

export function Dashboard() {
  const data = [
    { id: 1, name: "T1", sales: 4000 },
    { id: 2, name: "T2", sales: 3000 },
    { id: 3, name: "T3", sales: 2000 },
    { id: 4, name: "T4", sales: 2780 },
    { id: 5, name: "T5", sales: 1890 },
    { id: 6, name: "T6", sales: 2390 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Tổng quan hệ thống</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between pb-4">
            <h3 className="text-sm font-medium text-gray-500">Tổng số đại lý</h3>
            <Users className="text-blue-500" size={20} />
          </div>
          <div className="text-2xl font-bold">128</div>
          <p className="text-xs text-green-500 mt-1">+4 trong tháng này</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between pb-4">
            <h3 className="text-sm font-medium text-gray-500">Mặt hàng</h3>
            <Package className="text-purple-500" size={20} />
          </div>
          <div className="text-2xl font-bold">45</div>
          <p className="text-xs text-gray-500 mt-1">Đang kinh doanh</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between pb-4">
            <h3 className="text-sm font-medium text-gray-500">Phiếu xuất tháng này</h3>
            <ShoppingCart className="text-orange-500" size={20} />
          </div>
          <div className="text-2xl font-bold">342</div>
          <p className="text-xs text-green-500 mt-1">+12% so với tháng trước</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between pb-4">
            <h3 className="text-sm font-medium text-gray-500">Doanh thu</h3>
            <TrendingUp className="text-green-500" size={20} />
          </div>
          <div className="text-2xl font-bold">1.2B ₫</div>
          <p className="text-xs text-green-500 mt-1">+2.4% so với tháng trước</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium mb-4">Biểu đồ doanh số 6 tháng gần nhất</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid key="grid" strokeDasharray="3 3" vertical={false} />
              <XAxis key="xaxis" dataKey="name" />
              <YAxis key="yaxis" />
              <Tooltip key="tooltip" />
              <Legend key="legend" />
              <Bar key="bar" dataKey="sales" name="Doanh số (Triệu VNĐ)" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
