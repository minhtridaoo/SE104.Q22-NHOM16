import { useState } from "react";

export function NewAgency() {
  const [formData, setFormData] = useState({
    name: "",
    typeId: "Loại 1",
    phone: "",
    address: "",
    districtId: "Quận 1",
    email: "",
    receiveDate: new Date().toISOString().split("T")[0]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Save to localStorage
    const saved = localStorage.getItem('agencies');
    const existing = saved ? JSON.parse(saved) : [
      { id: "DL01", name: "Đại lý A", type: "Loại 1", district: "Quận 1", debt: 1500000, address: "123 Nguyễn Thị Minh Khai, Quận 1", phone: "0901234567", email: "dailyA@example.com" },
      { id: "DL02", name: "Đại lý B", type: "Loại 2", district: "Quận 3", debt: 500000, address: "456 Lê Lợi, Quận 1", phone: "0902345678", email: "dailyB@example.com" },
      { id: "DL03", name: "Đại lý C", type: "Loại 1", district: "Tân Bình", debt: 0, address: "789 Trần Hưng Đạo, Quận 5", phone: "0903456789", email: "dailyC@example.com" },
      { id: "DL04", name: "Đại lý D", type: "Loại 2", district: "Quận 1", debt: 2000000, address: "111 Hai Bà Trưng, Quận 1", phone: "0904567890", email: "dailyD@example.com" },
    ];
    
    const getInitials = (name: string) => {
      // Get the first letter of each word and uppercase it.
      return name.split(' ').map(w => w.charAt(0).toUpperCase()).join('');
    };
    
    const getTypeCode = (type: string) => type === 'Loại 1' ? 'L1' : 'L2';
    const getDateCode = (date: string) => date.replace(/-/g, '').slice(2);
    
    // Generate base ID
    let newId = `${getInitials(formData.name)}-${getTypeCode(formData.typeId)}-${getDateCode(formData.receiveDate)}`;
    
    // Handle duplicates
    let counter = 1;
    let finalId = newId;
    while(existing.some((a: any) => a.id === finalId)) {
      finalId = `${newId}-${counter}`;
      counter++;
    }
    
    const newAgency = {
      id: finalId,
      name: formData.name,
      type: formData.typeId,
      district: formData.districtId,
      address: formData.address,
      phone: formData.phone,
      email: formData.email,
      debt: 0
    };
    
    localStorage.setItem('agencies', JSON.stringify([...existing, newAgency]));
    alert("Thêm đại lý thành công!");
    
    // Reset form
    setFormData({
      name: "",
      typeId: "Loại 1",
      phone: "",
      address: "",
      districtId: "Quận 1",
      email: "",
      receiveDate: new Date().toISOString().split("T")[0]
    });
  };

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tiếp nhận đại lý</h1>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên đại lý</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                  placeholder="Nhập tên đại lý"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loại đại lý</label>
                <select 
                  value={formData.typeId}
                  onChange={(e) => setFormData({...formData, typeId: e.target.value})}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                >
                  <option value="Loại 1">Loại 1</option>
                  <option value="Loại 2">Loại 2</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Điện thoại</label>
                <input 
                  type="text" 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                  placeholder="Nhập số điện thoại"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ</label>
                <input 
                  type="text" 
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                  placeholder="Nhập địa chỉ"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quận</label>
                <select 
                  value={formData.districtId}
                  onChange={(e) => setFormData({...formData, districtId: e.target.value})}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                >
                  <option value="Quận 1">Quận 1</option>
                  <option value="Quận 2">Quận 2</option>
                  <option value="Quận 3">Quận 3</option>
                  <option value="Quận Tân Bình">Quận Tân Bình</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm"
                  placeholder="Nhập email"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ngày tiếp nhận</label>
                <input 
                  type="date" 
                  value={formData.receiveDate}
                  onChange={(e) => setFormData({...formData, receiveDate: e.target.value})}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm text-gray-700"
                  required
                />
              </div>
            </div>

            <div className="pt-4 flex justify-start">
              <button 
                type="submit" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors"
              >
                Thêm đại lý
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
