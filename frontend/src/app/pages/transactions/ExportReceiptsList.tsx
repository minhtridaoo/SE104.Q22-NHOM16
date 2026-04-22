import { useState, useEffect } from "react";
import { Search, Plus, FileText, Eye, Building2, X } from "lucide-react";
import { Link } from "react-router";

interface ExportReceiptItem {
  id: number;
  name: string;
  unit: string;
  quantity: number;
  price: number;
  total: number;
}

interface ExportReceipt {
  id: string;
  agencyId: string;
  date: string;
  total: number;
  amountPaid: number;
  remaining: number;
  items?: ExportReceiptItem[];
}

export function ExportReceiptsList() {
  const [receipts, setReceipts] = useState<ExportReceipt[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<ExportReceipt | null>(null);

  useEffect(() => {
    const savedReceipts = JSON.parse(localStorage.getItem('export_receipts') || '[]');
    setReceipts(savedReceipts.reverse()); // Show newest first
  }, []);

  const filteredReceipts = receipts.filter(r => 
    r.agencyId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.date.includes(searchTerm)
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Danh sách phiếu xuất</h1>
        <Link 
          to="/transactions/export" 
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <Plus size={18} /> Thêm phiếu xuất
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <div className="relative w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
              placeholder="Tìm kiếm theo mã đại lý..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  STT
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mã Đại Lý
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày Xuất
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tổng Tiền
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Đã Thanh Toán
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Còn Lại
                </th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredReceipts.length > 0 ? (
                filteredReceipts.map((receipt, index) => (
                  <tr key={receipt.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Building2 className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm font-medium text-gray-900">{receipt.agencyId}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(receipt.date).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-gray-900">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(receipt.total)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-green-600">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(receipt.amountPaid)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-red-600">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(receipt.remaining)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      <button 
                        className="text-indigo-600 hover:text-indigo-900 transition-colors" 
                        title="Xem chi tiết"
                        onClick={() => setSelectedReceipt(receipt)}
                      >
                        <Eye className="h-5 w-5 mx-auto" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <FileText className="h-10 w-10 text-gray-300 mb-2" />
                      <p>Chưa có phiếu xuất nào.</p>
                      <Link to="/transactions/export" className="text-indigo-600 hover:underline mt-1">
                        Tạo phiếu xuất đầu tiên
                      </Link>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-bold text-gray-900">Chi tiết Phiếu Xuất Hàng</h2>
              <button 
                onClick={() => setSelectedReceipt(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-500">Mã phiếu</p>
                  <p className="font-medium text-gray-900">PX-{selectedReceipt.id.slice(-6)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Ngày lập</p>
                  <p className="font-medium text-gray-900">{new Date(selectedReceipt.date).toLocaleDateString('vi-VN')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Mã đại lý</p>
                  <div className="flex items-center mt-1">
                    <Building2 className="h-4 w-4 text-gray-400 mr-2" />
                    <p className="font-medium text-gray-900">{selectedReceipt.agencyId}</p>
                  </div>
                </div>
              </div>

              <h3 className="font-semibold text-gray-900 mb-3 border-b pb-2">Danh sách mặt hàng</h3>
              <div className="border border-gray-200 rounded-md overflow-hidden mb-6">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-700">
                    <tr>
                      <th className="px-4 py-2 font-medium w-12 text-center">STT</th>
                      <th className="px-4 py-2 font-medium">Mặt Hàng</th>
                      <th className="px-4 py-2 font-medium text-center">ĐVT</th>
                      <th className="px-4 py-2 font-medium text-right">Số Lượng</th>
                      <th className="px-4 py-2 font-medium text-right">Đơn Giá</th>
                      <th className="px-4 py-2 font-medium text-right">Thành Tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {selectedReceipt.items && selectedReceipt.items.length > 0 ? (
                      selectedReceipt.items.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-center text-gray-500">{idx + 1}</td>
                          <td className="px-4 py-2 font-medium">{item.name || "Không rõ"}</td>
                          <td className="px-4 py-2 text-center text-gray-500">{item.unit}</td>
                          <td className="px-4 py-2 text-right">{item.quantity}</td>
                          <td className="px-4 py-2 text-right text-gray-500">
                            {new Intl.NumberFormat('vi-VN').format(item.price)}
                          </td>
                          <td className="px-4 py-2 text-right font-medium text-gray-900">
                            {new Intl.NumberFormat('vi-VN').format(item.total)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-gray-500 italic">
                          Không có dữ liệu chi tiết mặt hàng
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <div className="w-64 space-y-2 text-sm">
                  <div className="flex justify-between pb-2 border-b">
                    <span className="text-gray-500">Tổng tiền:</span>
                    <span className="font-semibold text-gray-900">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedReceipt.total)}
                    </span>
                  </div>
                  <div className="flex justify-between pb-2 border-b">
                    <span className="text-gray-500">Số tiền trả:</span>
                    <span className="font-semibold text-green-600">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedReceipt.amountPaid)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-gray-700 font-medium">Còn lại:</span>
                    <span className="font-bold text-red-600">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedReceipt.remaining)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end">
              <button 
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-medium text-sm transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}