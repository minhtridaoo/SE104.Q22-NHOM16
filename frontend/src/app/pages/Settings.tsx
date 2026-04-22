import { useState } from "react";
import { Edit2, Trash2 } from "lucide-react";
import clsx from "clsx";

export function Settings() {
  const [activeTab, setActiveTab] = useState("loai-dai-ly");

  const tabs = [
    { id: "loai-dai-ly", label: "Loại đại lý" },
    { id: "mat-hang", label: "Mặt hàng" },
    { id: "don-vi-tinh", label: "Đơn vị tính" },
    { id: "so-luong", label: "Số lượng" },
    { id: "ty-le-don-gia", label: "Tỷ lệ đơn giá" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Quy định</h1>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px px-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  "whitespace-nowrap py-4 px-4 border-b-2 font-medium text-sm transition-colors",
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                )}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === "loai-dai-ly" && <AgencyTypeTab />}
          {activeTab === "so-luong" && <QuantityTab />}
          {activeTab === "mat-hang" && <ItemTab />}
          {activeTab === "don-vi-tinh" && <UnitTab />}
          {activeTab === "ty-le-don-gia" && <UnitPriceRatioTab />}
        </div>
      </div>
    </div>
  );
}

function AgencyTypeTab() {
  const [types, setTypes] = useState([
    { id: 1, name: "Loại 1", maxDebt: 100000000 },
    { id: 2, name: "Loại 2", maxDebt: 50000000 },
  ]);
  const [newName, setNewName] = useState("");
  const [newMaxDebt, setNewMaxDebt] = useState("");

  const handleAdd = () => {
    if (!newName || !newMaxDebt) return;
    setTypes([...types, { id: Date.now(), name: newName, maxDebt: Number(newMaxDebt) }]);
    setNewName("");
    setNewMaxDebt("");
  };

  const handleDelete = (id: number) => {
    setTypes(types.filter(t => t.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Thông tin số lượng loại đại lý</h3>
        
        <div className="flex items-center gap-4 max-w-xl">
          <label className="text-sm text-gray-700 whitespace-nowrap">Số lượng loại đại lý hiện tại:</label>
          <div className="font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-md text-sm border border-blue-100">
            {types.length}
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-gray-100">
        <h3 className="font-semibold text-gray-900">Danh sách loại đại lý</h3>
        
        <div className="flex items-end gap-4 max-w-2xl">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên loại</label>
            <input 
              type="text" 
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
              placeholder="VD: Loại 3"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Nợ tối đa</label>
            <input 
              type="number" 
              value={newMaxDebt}
              onChange={(e) => setNewMaxDebt(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
              placeholder="VD: 20000000"
            />
          </div>
          <button 
            onClick={handleAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap h-[38px]"
          >
            Thêm loại
          </button>
        </div>

        <div className="border border-gray-200 rounded-md overflow-hidden mt-4">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-medium w-16">STT</th>
                <th className="px-6 py-3 font-medium">Tên loại đại lý</th>
                <th className="px-6 py-3 font-medium">Số tiền nợ tối đa</th>
                <th className="px-6 py-3 font-medium text-center w-24">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {types.map((type, index) => (
                <tr key={type.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4">{type.name}</td>
                  <td className="px-6 py-4">{new Intl.NumberFormat('vi-VN').format(type.maxDebt)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-3 text-gray-400">
                      <button className="hover:text-blue-600"><Edit2 size={16} /></button>
                      <button 
                        onClick={() => handleDelete(type.id)}
                        className="hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function UnitTab() {
  const [units, setUnits] = useState([
    { id: 1, name: "Cái" },
    { id: 2, name: "Hộp" },
    { id: 3, name: "Chai" },
  ]);
  const [newName, setNewName] = useState("");

  const handleAdd = () => {
    if (!newName) return;
    setUnits([...units, { id: Date.now(), name: newName }]);
    setNewName("");
  };

  const handleDelete = (id: number) => {
    setUnits(units.filter(u => u.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Thông tin số lượng đơn vị tính</h3>
        
        <div className="flex items-center gap-4 max-w-xl">
          <label className="text-sm text-gray-700 whitespace-nowrap">Số lượng đơn vị tính hiện tại:</label>
          <div className="font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-md text-sm border border-blue-100">
            {units.length}
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-gray-100">
        <h3 className="font-semibold text-gray-900">Danh sách đơn vị tính</h3>
        
        <div className="flex items-end gap-4 max-w-sm">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên ĐVT</label>
            <input 
              type="text" 
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
              placeholder="VD: Kilogram"
            />
          </div>
          <button 
            onClick={handleAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap h-[38px]"
          >
            Thêm ĐVT
          </button>
        </div>

        <div className="border border-gray-200 rounded-md overflow-hidden mt-4">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-medium w-16">STT</th>
                <th className="px-6 py-3 font-medium">Tên ĐVT</th>
                <th className="px-6 py-3 font-medium text-center w-24">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {units.map((unit, index) => (
                <tr key={unit.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4">{unit.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-3 text-gray-400">
                      <button className="hover:text-blue-600"><Edit2 size={16} /></button>
                      <button 
                        onClick={() => handleDelete(unit.id)}
                        className="hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ItemTab() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('agency_items');
    if (saved) return JSON.parse(saved);
    return [
      { id: "MH01", name: "Sữa tắm Vinamilk", unit: "Chai", defaultPrice: 204000 },
      { id: "MH02", name: "Bánh quy Oishi", unit: "Gói", defaultPrice: 15500 },
      { id: "MH03", name: "Gạo ST25", unit: "Kg", defaultPrice: 36000 },
    ];
  });

  const [newName, setNewName] = useState("");
  const [newUnit, setNewUnit] = useState("");
  const [newPrice, setNewPrice] = useState("");

  const handleAdd = () => {
    if (!newName || !newUnit || !newPrice) return;
    const newItems = [...items, { id: `MH${Date.now()}`, name: newName, unit: newUnit, defaultPrice: Number(newPrice) }];
    setItems(newItems);
    localStorage.setItem('agency_items', JSON.stringify(newItems));
    setNewName("");
    setNewUnit("");
    setNewPrice("");
  };

  const handleDelete = (id: string) => {
    const newItems = items.filter((i: any) => i.id !== id);
    setItems(newItems);
    localStorage.setItem('agency_items', JSON.stringify(newItems));
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Thông tin số lượng mặt hàng</h3>
        
        <div className="flex items-center gap-4 max-w-xl">
          <label className="text-sm text-gray-700 whitespace-nowrap">Số lượng mặt hàng hiện tại:</label>
          <div className="font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-md text-sm border border-blue-100">
            {items.length}
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-gray-100">
        <h3 className="font-semibold text-gray-900">Danh sách các mặt hàng hỗ trợ</h3>
        
        <div className="flex items-end gap-4 max-w-4xl">
          <div className="flex-[2]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên mặt hàng</label>
            <input 
              type="text" 
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
              placeholder="VD: Phân bón loại 1"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Đơn vị tính</label>
            <input 
              type="text" 
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
              placeholder="VD: Bao"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Đơn giá nhập</label>
            <input 
              type="number" 
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
              placeholder="VD: 150000"
            />
          </div>
          <button 
            onClick={handleAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap h-[38px]"
          >
            Thêm mặt hàng
          </button>
        </div>

        <div className="border border-gray-200 rounded-md overflow-hidden mt-4">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-medium w-16">STT</th>
                <th className="px-6 py-3 font-medium">Tên mặt hàng</th>
                <th className="px-6 py-3 font-medium">Đơn vị tính</th>
                <th className="px-6 py-3 font-medium">Đơn giá mặc định</th>
                <th className="px-6 py-3 font-medium text-center w-24">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {items.map((item: any, index: number) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{item.id} - {item.name}</td>
                  <td className="px-6 py-4">{item.unit}</td>
                  <td className="px-6 py-4">{new Intl.NumberFormat('vi-VN').format(item.defaultPrice)} đ</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-3 text-gray-400">
                      <button className="hover:text-blue-600"><Edit2 size={16} /></button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function UnitPriceRatioTab() {
  const [ratio, setRatio] = useState("102"); // default 102%
  
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Quy định tỷ lệ tính đơn giá xuất</h3>
        <p className="text-sm text-gray-500 mb-4">
          Hệ thống sẽ tự động tính đơn giá xuất dựa trên tỷ lệ này so với đơn giá nhập của mặt hàng tương ứng.
        </p>
        
        <div className="flex items-center gap-4 max-w-xl bg-gray-50 p-6 rounded-lg border border-gray-200">
          <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Tỷ lệ đơn giá xuất (%) = </label>
          <input 
            type="number" 
            value={ratio}
            onChange={(e) => setRatio(e.target.value)}
            className="w-24 rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-base font-semibold text-center text-blue-600"
          />
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap">
            Lưu thay đổi
          </button>
        </div>

        <div className="mt-4 text-sm text-gray-600 p-4 bg-blue-50 border border-blue-100 rounded-md inline-block">
          <strong>Ví dụ:</strong> Nếu tỷ lệ là 102%, và đơn giá nhập là 100.000đ thì đơn giá xuất sẽ là 102.000đ.
        </div>
      </div>
    </div>
  );
}

function QuantityTab() {
  const [districts] = useState([
    { id: 1, name: "Quận 1" },
    { id: 2, name: "Quận 2" },
    { id: 3, name: "Quận 3" },
    { id: 4, name: "Quận 4" },
    { id: 5, name: "Quận 5" },
    { id: 6, name: "Quận 6" },
  ]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Quy định số lượng đại lý tối đa trong 1 quận</h3>
        
        <div className="flex items-center gap-4 max-w-xl">
          <label className="text-sm text-gray-700 whitespace-nowrap">Số lượng đại lý tối đa trong một quận</label>
          <input 
            type="number" 
            defaultValue="4"
            className="w-24 rounded-md border border-gray-300 px-3 py-1.5 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm text-center"
          />
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md font-medium text-sm transition-colors whitespace-nowrap">
            Cập nhật
          </button>
        </div>

        <div className="border border-gray-200 rounded-md overflow-hidden mt-4">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-medium">Quy định</th>
                <th className="px-6 py-3 font-medium">Giá trị</th>
                <th className="px-6 py-3 font-medium text-center w-24">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4">Số lượng đại lý tối đa trong một quận</td>
                <td className="px-6 py-4">4</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-3 text-gray-400">
                    <button className="hover:text-blue-600"><Edit2 size={16} /></button>
                    <button className="hover:text-red-600"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-gray-100">
        <h3 className="font-semibold text-gray-900">Danh sách quận</h3>
        
        <div className="flex items-end gap-4 max-w-sm">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên quận</label>
            <input 
              type="text" 
              className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
            />
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap h-[38px]">
            Thêm quận
          </button>
        </div>

        <div className="border border-gray-200 rounded-md overflow-hidden mt-4">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-medium w-16">STT</th>
                <th className="px-6 py-3 font-medium">Tên quận</th>
                <th className="px-6 py-3 font-medium text-center w-24">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {districts.map((district, index) => (
                <tr key={district.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4">{district.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-3 text-gray-400">
                      <button className="hover:text-blue-600"><Edit2 size={16} /></button>
                      <button className="hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
