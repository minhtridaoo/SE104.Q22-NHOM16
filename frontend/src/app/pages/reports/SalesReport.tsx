import { useState } from "react";
import { Search, Download, Printer } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { apiFetch } from "../../../../utils/api";
export function SalesReport() {
  const [formData, setFormData] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const handleGenerate = async () => {
    setLoading(true);
    setMessage("");
    try {
      await apiFetch("/baocao/doanhthu", {
        method: "POST",
        body: JSON.stringify({ thang: formData.month, nam: formData.year }),
      });
      const data = await apiFetch<any[]>(
        `/baocao/xem-doanhthu?thang=${formData.month}&nam=${formData.year}`,
      );
      const formatted = data.map((item) => ({
        ...item,
        TongTriGia: Number(item.TongTriGia || 0),
        TiLe: Number(item.TiLe || 0),
      }));
      setReports(formatted);
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };
  const handleExportCSV = () => {
    if (reports.length === 0) return;
    const headers = ["STT", "Đại lý", "Số phiếu xuất", "Tổng giá trị", "Tỷ lệ"];
    const rows = reports.map((r, i) => [
      i + 1,
      r.TenDaiLy,
      r.SoLuongPhieuXuat,
      r.TongTriGia,
      `${Number(r.TiLe).toFixed(1)}%`,
    ]);
    const csvContent =
      "\uFEFF" +
      [
        headers.join(","),
        ...rows.map((e) =>
          e.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(","),
        ),
      ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `BaoCaoDoanhSo_${formData.month}_${formData.year}.csv`,
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 print:text-center print:text-3xl">
        Báo cáo doanh số
      </h1>
      {message && (
        <div className="px-4 py-3 rounded-md text-sm bg-red-50 text-red-700 border border-red-200 print:hidden">
          {message}
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 print:hidden">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-48">
            <select
              value={formData.month}
              onChange={(e) =>
                setFormData({ ...formData, month: parseInt(e.target.value) })
              }
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  Tháng {m}
                </option>
              ))}
            </select>
          </div>
          <div className="w-48">
            <input
              type="number"
              value={formData.year}
              onChange={(e) =>
                setFormData({ ...formData, year: parseInt(e.target.value) })
              }
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm disabled:opacity-50 flex items-center gap-2"
          >
            <Search size={16} /> {loading ? "Đang lập..." : "Lập & Xem báo cáo"}
          </button>
        </div>
        {reports.length > 0 && (
          <>
            <div className="mb-8 bg-gray-50 p-4 rounded-lg border flex justify-between items-start print:hidden">
              <div className="flex-1">
                <h3 className="text-center font-medium text-gray-700 mb-4">
                  Biểu đồ doanh số tháng {formData.month}/{formData.year}
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reports}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="TenDaiLy" tick={{ fontSize: 12 }} />
                      <YAxis
                        tickFormatter={(v) => `${v / 1000000}M`}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        formatter={(v: number) => [
                          `${new Intl.NumberFormat("vi-VN").format(v)} VNĐ`,
                          "Doanh số",
                        ]}
                      />
                      <Bar
                        dataKey="TongTriGia"
                        fill="#4F46E5"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-800 text-lg">
                Báo cáo chi tiết
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={handleExportCSV}
                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download size={14} /> Xuất Excel
                </button>
                <button
                  onClick={() => window.print()}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer size={14} /> In PDF
                </button>
              </div>
            </div>
            <table className="w-full text-left text-sm border border-gray-200 rounded-md border-collapse">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 font-medium w-16 text-gray-700">
                    STT
                  </th>
                  <th className="px-6 py-3 font-medium text-gray-700">
                    Đại lý
                  </th>
                  <th className="px-6 py-3 font-medium text-gray-700">
                    Số phiếu xuất
                  </th>
                  <th className="px-6 py-3 font-medium text-gray-700 text-right">
                    Tổng giá trị
                  </th>
                  <th className="px-6 py-3 font-medium text-gray-700 text-right">
                    Tỷ lệ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {reports.map((r: any, i: number) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-500">{i + 1}</td>
                    <td className="px-6 py-4 font-medium text-indigo-600">
                      {r.TenDaiLy}
                    </td>
                    <td className="px-6 py-4">{r.SoLuongPhieuXuat}</td>
                    <td className="px-6 py-4 text-right font-semibold">
                      {new Intl.NumberFormat("vi-VN").format(r.TongTriGia)} ₫
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">
                      {Number(r.TiLe).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
      {}
      {reports.length > 0 && (
        <div className="hidden print:block space-y-6">
          <h2 className="text-center font-bold text-xl text-gray-900">
            Báo cáo doanh số tháng {formData.month}/{formData.year}
          </h2>
          <table className="w-full text-left text-xs border-collapse">
            <thead className="border-b-2 border-gray-800 bg-transparent">
              <tr>
                <th className="py-2 font-bold w-12">STT</th>
                <th className="py-2 font-bold">Đại lý</th>
                <th className="py-2 font-bold text-center">Số phiếu xuất</th>
                <th className="py-2 font-bold text-right">
                  Tổng giá trị (VNĐ)
                </th>
                <th className="py-2 font-bold text-right">Tỷ lệ (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-300">
              {reports.map((r: any, i: number) => (
                <tr key={i} className="py-2">
                  <td className="py-3 text-gray-600">{i + 1}</td>
                  <td className="py-3 font-bold">{r.TenDaiLy}</td>
                  <td className="py-3 text-center">{r.SoLuongPhieuXuat}</td>
                  <td className="py-3 text-right font-medium">
                    {new Intl.NumberFormat("vi-VN").format(r.TongTriGia)}
                  </td>
                  <td className="py-3 text-right">
                    {Number(r.TiLe).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
