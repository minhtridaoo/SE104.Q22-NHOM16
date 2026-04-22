import { useState, useEffect } from "react";
import { Save, Plus, Trash2 } from "lucide-react";

const defaultAgencies = [
  { id: "DL01", name: "Đại lý A", type: "Loại 1" },
  { id: "DL02", name: "Đại lý B", type: "Loại 2" },
  { id: "DL03", name: "Đại lý C", type: "Loại 1" },
  { id: "DL04", name: "Đại lý D", type: "Loại 2" }
];

export function ExportReceipt() {
  const [agencies] = useState(() => {
    const saved = localStorage.getItem('agencies');
    if (saved) return JSON.parse(saved);
    return defaultAgencies;
  });

  const [availableItems, setAvailableItems] = useState<any[]>([]);
  
  useEffect(() => {
    const saved = localStorage.getItem('agency_items');
    if (saved) {
      setAvailableItems(JSON.parse(saved));
    } else {
      const defaultItems = [
        { id: "MH01", name: "Sữa tắm Vinamilk", unit: "Chai", defaultPrice: 204000 },
        { id: "MH02", name: "Bánh quy Oishi", unit: "Gói", defaultPrice: 15500 },
        { id: "MH03", name: "Gạo ST25", unit: "Kg", defaultPrice: 36000 },
      ];
      setAvailableItems(defaultItems);
      localStorage.setItem('agency_items', JSON.stringify(defaultItems));
    }
  }, []);

  const [formData, setFormData] = useState({
    receiptNo: `PX-DL01-${new Date().toISOString().split("T")[0].replace(/-/g, '').slice(2)}`,
    agencyId: "DL01",
    date: new Date().toISOString().split("T")[0],
    amountPaid: "" as number | string
  });

  // Automatically update receiptNo when agency or date changes
  useEffect(() => {
    const dateCode = formData.date.replace(/-/g, '').slice(2);
    setFormData(prev => ({...prev, receiptNo: `PX-${prev.agencyId}-${dateCode}`}));
  }, [formData.agencyId, formData.date]);

  const [items, setItems] = useState([
    { id: 1, itemId: "MH01", name: "Sữa tắm Vinamilk", unit: "Chai", quantity: "" as number | string, price: 204000, total: 0 },
  ]);

  // Hàm lấy Đơn giá xuất = Đơn giá nhập gần nhất * 1.05 (Quy định 105%)
  const getExportPrice = (itemId: string) => {
    try {
      const importReceipts = JSON.parse(localStorage.getItem('import_receipts') || '[]');
      let latestPrice = 0;
      let latestDate = 0;

      importReceipts.forEach((receipt: any) => {
        const receiptDate = new Date(receipt.date).getTime();
        receipt.items.forEach((item: any) => {
          if (item.itemId === itemId || item.name === availableItems.find(i => i.id === itemId)?.name) {
            if (receiptDate >= latestDate) {
              latestDate = receiptDate;
              latestPrice = item.price;
            }
          }
        });
      });

      if (latestPrice > 0) {
        // Áp dụng quy định: Đơn giá xuất = 105% đơn giá nhập
        return Math.round(latestPrice * 1.05);
      }
    } catch (e) {
      console.error(e);
    }
    
    // Nếu chưa từng nhập hàng, lấy giá mặc định
    return availableItems.find(i => i.id === itemId)?.defaultPrice || 0;
  };

  const handleAddItem = () => {
    const defaultItem = availableItems[0];
    if (!defaultItem) return;
    
    const exportPrice = getExportPrice(defaultItem.id);
    setItems([...items, { 
      id: Date.now(), 
      itemId: defaultItem.id, 
      name: defaultItem.name, 
      unit: defaultItem.unit, 
      quantity: "" as number | string, 
      price: exportPrice, 
      total: 0 
    }]);
  };

  const handleRemoveItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.price) || 0), 0);
  };

  const totalAmount = calculateTotal();
  const amountPaid = Number(formData.amountPaid) || 0;
  const remaining = totalAmount - amountPaid;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Phiếu Xuất Hàng</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6">
          <form className="space-y-6">
            <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Số phiếu xuất (Sinh tự động)</label>
                <input 
                  type="text" 
                  value={formData.receiptNo}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 bg-gray-50 text-gray-500 sm:text-sm font-mono uppercase"
                  placeholder="VD: PX-DL01-231024"
                  readOnly
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Mã Đại lý</label>
                <select 
                  value={formData.agencyId}
                  onChange={(e) => setFormData({...formData, agencyId: e.target.value})}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                >
                  {agencies.map((agency: any) => (
                    <option key={agency.id} value={agency.id}>
                      {agency.id} - {agency.name} ({agency.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Ngày lập phiếu</label>
                <input 
                  type="date" 
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                  required
                />
              </div>
            </div>

            <div className="mt-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Chi tiết xuất hàng</h3>
                <button type="button" onClick={handleAddItem} className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-medium">
                  <Plus size={16} /> Thêm dòng
                </button>
              </div>

              <div className="border border-gray-200 rounded-md overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-2 font-semibold w-12 text-center">STT</th>
                      <th className="px-4 py-2 font-semibold">Mặt Hàng</th>
                      <th className="px-4 py-2 font-semibold w-24">Đơn Vị Tính</th>
                      <th className="px-4 py-2 font-semibold w-24 text-right">Số Lượng Xuất</th>
                      <th className="px-4 py-2 font-semibold w-32 text-right">Đơn Giá Xuất</th>
                      <th className="px-4 py-2 font-semibold w-32 text-right">Thành Tiền</th>
                      <th className="px-4 py-2 font-semibold w-12 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {items.map((item, index) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-center text-gray-500">{index + 1}</td>
                        <td className="px-4 py-2">
                          <select 
                            className="w-full border-transparent bg-transparent focus:border-indigo-500 focus:ring-0 rounded-sm p-1 text-sm"
                            value={item.itemId || "MH01"}
                            onChange={(e) => {
                              const selected = availableItems.find(i => i.id === e.target.value);
                              if (selected) {
                                const exportPrice = getExportPrice(selected.id);
                                const newItems = [...items];
                                newItems[index].itemId = selected.id;
                                newItems[index].name = selected.name;
                                newItems[index].unit = selected.unit;
                                newItems[index].price = exportPrice;
                                newItems[index].total = (Number(newItems[index].quantity) || 0) * exportPrice;
                                setItems(newItems);
                              }
                            }}
                          >
                            {availableItems.map(opt => (
                              <option key={opt.id} value={opt.id}>{opt.id} - {opt.name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-2 text-center text-gray-500 bg-gray-50/50">{item.unit}</td>
                        <td className="px-4 py-2">
                          <input type="number" min="1" value={item.quantity} placeholder="1" className="w-full border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500 text-right p-1 text-sm" 
                            onChange={(e) => {
                              const val = e.target.value === "" ? "" : parseInt(e.target.value) || 0;
                              const newItems = [...items];
                              newItems[index].quantity = val;
                              newItems[index].total = (Number(val) || 0) * (Number(newItems[index].price) || 0);
                              setItems(newItems);
                            }}
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input type="number" min="0" value={item.price} className="w-full border-gray-300 bg-gray-100 rounded focus:ring-indigo-500 focus:border-indigo-500 text-right p-1 text-sm text-gray-500 cursor-not-allowed" 
                            title="Đơn giá xuất được tính tự động theo quy định (105% giá nhập gần nhất) và không thể sửa đổi."
                            readOnly
                          />
                        </td>
                        <td className="px-4 py-2 text-right font-medium text-gray-900">
                          {new Intl.NumberFormat('vi-VN').format(item.total)}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <button type="button" onClick={() => handleRemoveItem(item.id)} className="text-red-500 hover:text-red-700 p-1">
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <div className="w-1/2 min-w-80 border border-gray-200 rounded-md">
                <div className="p-3 border-b border-gray-200 flex justify-between bg-gray-50">
                  <span className="font-semibold text-gray-700">Tổng tiền:</span>
                  <span className="font-bold text-gray-900">{new Intl.NumberFormat('vi-VN').format(totalAmount)} ₫</span>
                </div>
                <div className="p-3 border-b border-gray-200 flex justify-between items-center bg-white">
                  <span className="font-semibold text-gray-700">Số tiền trả:</span>
                  <input 
                    type="number" 
                    value={formData.amountPaid}
                    placeholder="VND"
                    onChange={(e) => setFormData({...formData, amountPaid: e.target.value === "" ? "" : parseInt(e.target.value) || 0})}
                    className="border border-gray-300 rounded px-2 py-1 text-right w-40 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div className="p-3 flex justify-between bg-red-50 text-red-700">
                  <span className="font-bold">Còn lại:</span>
                  <span className="font-bold">{new Intl.NumberFormat('vi-VN').format(remaining)} ₫</span>
                </div>
              </div>
            </div>

            <div className="pt-6 flex justify-end">
              <button 
                type="button" 
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2"
                onClick={() => {
                  if (!formData.date) {
                    alert("Vui lòng chọn ngày lập phiếu!");
                    return;
                  }
                  if (!formData.agencyId) {
                    alert("Vui lòng chọn đại lý!");
                    return;
                  }
                  if (items.length === 0) {
                    alert("Vui lòng thêm ít nhất một mặt hàng!");
                    return;
                  }
                  const invalidItem = items.find(i => i.quantity <= 0);
                  if (invalidItem) {
                    alert("Số lượng mặt hàng phải lớn hơn 0!");
                    return;
                  }

                  const newReceipt = {
                    id: Date.now().toString(),
                    agencyId: formData.agencyId,
                    date: formData.date,
                    total: totalAmount,
                    amountPaid: amountPaid,
                    remaining: remaining,
                    items: items
                  };
                  const existing = JSON.parse(localStorage.getItem('export_receipts') || '[]');
                  localStorage.setItem('export_receipts', JSON.stringify([...existing, newReceipt]));
                  alert("Lưu thành công!");
                }}
              >
                <Save size={18} /> Lưu Phiếu Xuất
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
