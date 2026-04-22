import { Outlet, NavLink, useLocation, useNavigate } from "react-router";
import { 
  LayoutDashboard, 
  Settings as SettingsIcon, 
  Users, 
  PackageSearch,
  Send,
  Banknote,
  BarChart3,
  Menu,
  Bell,
  UserCircle,
  FileText,
  List,
  UserPlus,
  TrendingDown,
  TrendingUp,
  FilePlus,
  LogOut,
  PackagePlus,
  Receipt,
  ChevronDown,
  User,
  Key
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import clsx from "clsx";
import { useAuth } from "../contexts/AuthContext";

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/", icon: <LayoutDashboard size={18} />, label: "Trang chủ" },
    { to: "/agencies/new", icon: <UserPlus size={18} />, label: "Tiếp nhận đại lý" },
    { to: "/agencies/list", icon: <Users size={18} />, label: "Danh sách đại lý" },
    { to: "/transactions/import", icon: <PackagePlus size={18} />, label: "Phiếu nhập hàng" },
    { to: "/transactions/imports", icon: <PackageSearch size={18} />, label: "Danh sách phiếu nhập" },
    { to: "/transactions/export", icon: <Send size={18} />, label: "Phiếu xuất hàng" },
    { to: "/transactions/exports", icon: <List size={18} />, label: "Danh sách phiếu xuất" },
    { to: "/transactions/receipt", icon: <Banknote size={18} />, label: "Phiếu thu tiền" },
    { to: "/transactions/receipts", icon: <Receipt size={18} />, label: "Danh sách phiếu thu" },
    { to: "/reports/sales", icon: <TrendingUp size={18} />, label: "Báo cáo doanh số" },
    { to: "/reports/debt", icon: <TrendingDown size={18} />, label: "Báo cáo công nợ" },
    { to: "/settings", icon: <SettingsIcon size={18} />, label: "Quy định" },
  ];

  return (
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden text-sm">
      {/* Sidebar */}
      <div 
        className={clsx(
          "bg-white border-r border-gray-200 flex-shrink-0 transition-all duration-300 overflow-y-auto flex flex-col",
          sidebarOpen ? "w-64" : "w-16"
        )}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-gray-200 bg-white sticky top-0 z-10">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-blue-600 rounded-md flex items-center justify-center">
                <span className="text-white font-bold text-lg leading-none">A</span>
              </div>
              <h1 className="font-bold text-gray-800 whitespace-nowrap text-sm">Agency Pro Max 16</h1>
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1 hover:bg-gray-100 rounded text-gray-500">
            <Menu size={20} />
          </button>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.to}
              title={!sidebarOpen ? item.label : undefined}
              className={({ isActive }) =>
                clsx(
                  "flex items-center px-3 py-2.5 rounded-md transition-colors",
                  sidebarOpen ? "justify-start gap-3 font-medium" : "justify-center",
                  isActive 
                    ? "bg-blue-50 text-blue-600" 
                    : "text-gray-700 hover:bg-gray-100"
                )
              }
            >
              {item.icon}
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex-1"></div>
          <div className="flex items-center gap-5">
            <button className="text-gray-500 hover:text-gray-700 relative p-1 transition-colors rounded-full hover:bg-gray-100">
              <Bell size={20} />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
            </button>
            <div className="relative border-l border-gray-200 pl-5" ref={userMenuRef}>
              <button 
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 hover:bg-gray-50 p-1.5 pr-2 rounded-lg transition-colors focus:outline-none"
              >
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200 text-blue-700">
                  <span className="font-semibold text-sm">
                    {(user?.username || "Admin").charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-col items-start hidden sm:flex">
                  <span className="text-sm font-semibold text-gray-700 leading-tight">
                    {user?.username || "Nguyễn Văn A"}
                  </span>
                  <span className="text-xs text-gray-500">Quản trị viên</span>
                </div>
                <ChevronDown size={16} className={`text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-3 border-b border-gray-100 sm:hidden">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {user?.username || "Nguyễn Văn A"}
                    </p>
                    <p className="text-xs text-gray-500 truncate">Quản trị viên</p>
                  </div>
                  
                  <div className="py-1">
                    <button onClick={() => setUserMenuOpen(false)} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors">
                      <User size={16} className="text-gray-400" />
                      Hồ sơ cá nhân
                    </button>
                    <button onClick={() => setUserMenuOpen(false)} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors">
                      <Key size={16} className="text-gray-400" />
                      Đổi mật khẩu
                    </button>
                    <button onClick={() => { setUserMenuOpen(false); navigate('/settings'); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors">
                      <SettingsIcon size={16} className="text-gray-400" />
                      Cài đặt hệ thống
                    </button>
                  </div>
                  
                  <div className="py-1 border-t border-gray-100">
                    <button 
                      onClick={() => {
                        setUserMenuOpen(false);
                        handleLogout();
                      }} 
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                    >
                      <LogOut size={16} className="text-red-500" />
                      Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
