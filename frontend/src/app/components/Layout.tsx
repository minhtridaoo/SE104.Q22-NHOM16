import { Outlet, NavLink, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  Settings as SettingsIcon,
  Users,
  PackageSearch,
  Send,
  Banknote,
  Menu,
  Bell,
  List,
  UserPlus,
  TrendingDown,
  TrendingUp,
  LogOut,
  PackagePlus,
  Receipt,
  ChevronDown,
  User,
  Key,
  X,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Info,
  Package,
  FileText,
  UserCog,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import clsx from "clsx";
import { useAuth } from "../contexts/AuthContext";
import { apiFetch } from "../../../utils/api";
function ChangePasswordModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [matKhauCu, setMatKhauCu] = useState("");
  const [matKhauMoi, setMatKhauMoi] = useState("");
  const [xacNhan, setXacNhan] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  if (!open) return null;
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (matKhauMoi.length < 4) {
      setMsg({ type: "error", text: "Mật khẩu mới phải có ít nhất 4 ký tự!" });
      return;
    }
    if (matKhauMoi !== xacNhan) {
      setMsg({ type: "error", text: "Mật khẩu xác nhận không khớp!" });
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/auth/doimatkhau", {
        method: "PUT",
        body: JSON.stringify({ matKhauCu, matKhauMoi }),
      });
      setMsg({ type: "success", text: "Đổi mật khẩu thành công!" });
      setMatKhauCu("");
      setMatKhauMoi("");
      setXacNhan("");
      setTimeout(onClose, 1500);
    } catch (err: any) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      {" "}
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        {" "}
        <div className="flex justify-between items-center px-6 py-4 border-b bg-gray-50">
          {" "}
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Key size={20} className="text-blue-600" /> Đổi mật khẩu
          </h2>{" "}
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100"
          >
            <X size={20} />
          </button>{" "}
        </div>{" "}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {" "}
          {msg.text && (
            <div
              className={clsx(
                "px-4 py-3 rounded-lg text-sm flex items-start gap-2",
                msg.type === "success"
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : "bg-red-50 text-red-700 border border-red-200",
              )}
            >
              {" "}
              {msg.type === "success" ? (
                <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
              )}{" "}
              <span>{msg.text}</span>{" "}
            </div>
          )}{" "}
          <div>
            {" "}
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mật khẩu hiện tại
            </label>{" "}
            <div className="relative">
              {" "}
              <input
                type={showOld ? "text" : "password"}
                value={matKhauCu}
                onChange={(e) => setMatKhauCu(e.target.value)}
                required
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Nhập mật khẩu hiện tại"
              />{" "}
              <button
                type="button"
                onClick={() => setShowOld(!showOld)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
              >
                {" "}
                {showOld ? <EyeOff size={16} /> : <Eye size={16} />}{" "}
              </button>{" "}
            </div>{" "}
          </div>{" "}
          <div>
            {" "}
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mật khẩu mới
            </label>{" "}
            <div className="relative">
              {" "}
              <input
                type={showNew ? "text" : "password"}
                value={matKhauMoi}
                onChange={(e) => setMatKhauMoi(e.target.value)}
                required
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Tối thiểu 4 ký tự"
              />{" "}
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
              >
                {" "}
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}{" "}
              </button>{" "}
            </div>{" "}
          </div>{" "}
          <div>
            {" "}
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Xác nhận mật khẩu mới
            </label>{" "}
            <div className="relative">
              {" "}
              <input
                type={showConfirm ? "text" : "password"}
                value={xacNhan}
                onChange={(e) => setXacNhan(e.target.value)}
                required
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Nhập lại mật khẩu mới"
              />{" "}
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
              >
                {" "}
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}{" "}
              </button>{" "}
            </div>{" "}
            {xacNhan && matKhauMoi && xacNhan !== matKhauMoi && (
              <p className="mt-1 text-xs text-red-500">
                Mật khẩu xác nhận không khớp!
              </p>
            )}{" "}
          </div>{" "}
          <div className="flex justify-end gap-3 pt-2">
            {" "}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Hủy
            </button>{" "}
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {" "}
              {loading ? "Đang xử lý..." : "Đổi mật khẩu"}{" "}
            </button>{" "}
          </div>{" "}
        </form>{" "}
      </div>{" "}
    </div>
  );
}
function ProfileModal({
  open,
  onClose,
  user,
}: {
  open: boolean;
  onClose: () => void;
  user: any;
}) {
  const [showId, setShowId] = useState(false);
  if (!open || !user) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      {" "}
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
        {" "}
        <div className="flex justify-between items-center px-6 py-4 border-b bg-gray-50">
          {" "}
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <User size={20} className="text-blue-600" /> Hồ sơ cá nhân
          </h2>{" "}
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100"
          >
            <X size={20} />
          </button>{" "}
        </div>{" "}
        <div className="p-6">
          {" "}
          <div className="flex flex-col items-center mb-6">
            {" "}
            <div className="h-20 w-20 rounded-full bg-blue-100 flex items-center justify-center border-2 border-blue-200 text-blue-700 mb-3">
              {" "}
              <span className="font-bold text-3xl">
                {(user.username || "A").charAt(0).toUpperCase()}
              </span>{" "}
            </div>{" "}
            <h3 className="text-lg font-bold text-gray-900">{user.username}</h3>{" "}
            <span className="text-sm text-gray-500 mt-0.5">
              {user.role === "BOSS" ? "Sếp tổng" : user.role === "ADMIN" ? "Quản trị viên" : "Nhân viên"}
            </span>{" "}
          </div>{" "}
          <div className="space-y-3 text-sm">
            {" "}
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              {" "}
              <span className="text-gray-500">Mã tài khoản:</span>{" "}
              <div className="flex items-center gap-2">
                {" "}
                <span className="font-medium text-gray-900 font-mono">
                  {" "}
                  {showId
                    ? `TK-${String(user.id).padStart(3, "0")}`
                    : "••••••"}{" "}
                </span>{" "}
                <button
                  onClick={() => setShowId(!showId)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  {" "}
                  {showId ? <EyeOff size={14} /> : <Eye size={14} />}{" "}
                </button>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              {" "}
              <span className="text-gray-500">Tên đăng nhập:</span>{" "}
              <span className="font-medium text-gray-900">
                {user.username}
              </span>{" "}
            </div>{" "}
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              {" "}
              <span className="text-gray-500">Quyền:</span>{" "}
              <span
                className={clsx(
                  "px-2 py-0.5 rounded-full text-xs font-medium",
                  user.role === "ADMIN"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-gray-100 text-gray-700",
                )}
              >
                {user.role === "BOSS" ? "Sếp tổng" : user.role === "ADMIN" ? "Quản trị viên" : "Nhân viên"}
              </span>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end">
          {" "}
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Đóng
          </button>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
function NotificationPopup({
  open,
  onClose,
  anchorRef,
}: {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
}) {
  const popupRef = useRef<HTMLDivElement>(null);
  const [notifications, setNotifications] = useState<
    { id: number; text: string; time: string; type: string }[]
  >([]);
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, onClose, anchorRef]);
  useEffect(() => {
    if (!open) return;
    const loadNotifs = async () => {
      const items: typeof notifications = [];
      try {
        const stats = await apiFetch<any>("/giaodich/thongke");
        items.push({
          id: 1,
          text: `Hệ thống hiện có ${stats.tongDaiLy} đại lý và ${stats.tongMatHang} mặt hàng.`,
          time: "Vừa cập nhật",
          type: "info",
        });
        if (stats.phieuXuatThang > 0) {
          items.push({
            id: 2,
            text: `Tháng này có ${stats.phieuXuatThang} phiếu xuất, doanh thu ${new Intl.NumberFormat("vi-VN", { notation: "compact" }).format(stats.doanhThuThang)} ₫.`,
            time: "Tháng này",
            type: "success",
          });
        }
      } catch {
        items.push({
          id: 1,
          text: "Không thể tải dữ liệu hệ thống.",
          time: "Vừa xong",
          type: "error",
        });
      }
      items.push({
        id: items.length + 1,
        text: "Chào mừng bạn đến với Agency Pro Max 16!",
        time: new Date().toLocaleDateString("en-GB"),
        type: "info",
      });
      setNotifications(items);
    };
    loadNotifs();
  }, [open]);
  if (!open) return null;
  return (
    <div
      ref={popupRef}
      className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden"
    >
      {" "}
      <div className="px-4 py-3 bg-gray-50 border-b flex justify-between items-center">
        {" "}
        <h3 className="font-semibold text-gray-900 text-sm">Thông báo</h3>{" "}
        <span className="text-xs text-gray-500">
          {notifications.length} thông báo
        </span>{" "}
      </div>{" "}
      <div className="max-h-64 overflow-y-auto divide-y divide-gray-100">
        {" "}
        {notifications.map((n) => (
          <div
            key={n.id}
            className="px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            {" "}
            <div className="flex items-start gap-3">
              {" "}
              <div
                className={clsx(
                  "mt-0.5 shrink-0 rounded-full p-1",
                  n.type === "success"
                    ? "bg-green-100 text-green-600"
                    : n.type === "error"
                      ? "bg-red-100 text-red-600"
                      : "bg-blue-100 text-blue-600",
                )}
              >
                {" "}
                {n.type === "success" ? (
                  <CheckCircle2 size={14} />
                ) : n.type === "error" ? (
                  <AlertCircle size={14} />
                ) : (
                  <Info size={14} />
                )}{" "}
              </div>{" "}
              <div className="flex-1 min-w-0">
                {" "}
                <p className="text-sm text-gray-700">{n.text}</p>{" "}
                <p className="text-xs text-gray-400 mt-1">{n.time}</p>{" "}
              </div>{" "}
            </div>{" "}
          </div>
        ))}{" "}
      </div>{" "}
      <div className="px-4 py-2.5 bg-gray-50 border-t text-center">
        {" "}
        <span className="text-xs text-gray-400">
          Đã hiện tất cả thông báo
        </span>{" "}
      </div>{" "}
    </div>
  );
}
export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showChangePass, setShowChangePass] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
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
  const allNavItems = [
    { to: "/", icon: <LayoutDashboard size={18} />, label: "Trang chủ", roles: ["BOSS", "ADMIN", "USER"] },
    {
      to: "/agencies/new",
      icon: <UserPlus size={18} />,
      label: "Tiếp nhận đại lý",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    {
      to: "/agencies/list",
      icon: <Users size={18} />,
      label: "Danh sách đại lý",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    {
      to: "/transactions/import",
      icon: <PackagePlus size={18} />,
      label: "Phiếu nhập hàng",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    {
      to: "/transactions/imports",
      icon: <PackageSearch size={18} />,
      label: "Danh sách phiếu nhập",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    {
      to: "/transactions/export",
      icon: <Send size={18} />,
      label: "Phiếu xuất hàng",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    {
      to: "/transactions/exports",
      icon: <List size={18} />,
      label: "Danh sách phiếu xuất",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    {
      to: "/transactions/receipt",
      icon: <Banknote size={18} />,
      label: "Phiếu thu tiền",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    {
      to: "/transactions/receipts",
      icon: <Receipt size={18} />,
      label: "Danh sách phiếu thu",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    {
      to: "/reports/sales",
      icon: <TrendingUp size={18} />,
      label: "Báo cáo doanh số",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    {
      to: "/reports/debt",
      icon: <TrendingDown size={18} />,
      label: "Báo cáo công nợ",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    {
      to: "/reports/inventory",
      icon: <Package size={18} />,
      label: "Báo cáo tồn kho",
      roles: ["BOSS", "ADMIN", "USER"]
    },
    { to: "/logs", icon: <FileText size={18} />, label: "Nhật ký hoạt động", roles: ["BOSS"] },
    { to: "/settings", icon: <SettingsIcon size={18} />, label: "Quy định", roles: ["BOSS", "ADMIN"] },
    { to: "/accounts", icon: <UserCog size={18} />, label: "Quản lý tài khoản", roles: ["BOSS", "ADMIN"] },
  ];
  
  const navItems = allNavItems.filter(item => item.roles.includes(user?.role || "USER"));
  return (
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden text-sm">
      {" "}
      {}{" "}
      <div
        className={clsx(
          "bg-white border-r border-gray-200 flex-shrink-0 transition-all duration-300 overflow-y-auto overflow-x-hidden flex flex-col print:hidden",
          sidebarOpen ? "w-64" : "w-16",
        )}
      >
        <div className={clsx(
          "h-16 flex items-center border-b border-gray-200 bg-white sticky top-0 z-10",
          sidebarOpen ? "justify-between px-4" : "justify-center"
        )}>
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-blue-600 rounded-md flex items-center justify-center shrink-0">
                <span className="text-white font-bold text-sm leading-none">SE</span>
              </div>
              <h1 className="font-bold text-gray-800 whitespace-nowrap text-sm">
                SE104.Q22_nhóm 16
              </h1>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 hover:bg-gray-100 rounded text-gray-500 shrink-0"
          >
            <Menu size={20} />
          </button>
        </div>{" "}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {" "}
          {navItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.to}
              end={item.to === "/"}
              title={!sidebarOpen ? item.label : undefined}
              className={({ isActive }) =>
                clsx(
                  "flex items-center px-3 py-2.5 rounded-md transition-colors overflow-hidden",
                  sidebarOpen
                    ? "justify-start gap-3 font-medium"
                    : "justify-center",
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-700 hover:bg-gray-100",
                )
              }
            >
              <div className="flex-shrink-0 flex items-center justify-center w-5">{item.icon}</div>
              <span className={clsx(
                "whitespace-nowrap transition-all duration-300",
                sidebarOpen ? "w-auto opacity-100 ml-3" : "w-0 opacity-0 ml-0 hidden"
              )}>
                {item.label}
              </span>
            </NavLink>
          ))}
        </nav>
      </div>{" "}
      {}{" "}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {" "}
        {}{" "}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 flex-shrink-0 print:hidden">
          {" "}
          <div className="flex-1"></div>{" "}
          <div className="flex items-center gap-5">
            {" "}
            {}{" "}
            <div className="relative">
              {" "}
              <button
                ref={notifRef}
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setUserMenuOpen(false);
                }}
                className="text-gray-500 hover:text-gray-700 relative p-1.5 transition-colors rounded-full hover:bg-gray-100"
              >
                {" "}
                <Bell size={20} />{" "}
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>{" "}
              </button>{" "}
              <NotificationPopup
                open={notifOpen}
                onClose={() => setNotifOpen(false)}
                anchorRef={notifRef}
              />{" "}
            </div>{" "}
            {}{" "}
            <div
              className="relative border-l border-gray-200 pl-5"
              ref={userMenuRef}
            >
              {" "}
              <button
                onClick={() => {
                  setUserMenuOpen(!userMenuOpen);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 hover:bg-gray-50 p-1.5 pr-2 rounded-lg transition-colors focus:outline-none"
              >
                {" "}
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200 text-blue-700">
                  {" "}
                  <span className="font-semibold text-sm">
                    {" "}
                    {(user?.username || "A").charAt(0).toUpperCase()}{" "}
                  </span>{" "}
                </div>{" "}
                <div className="flex flex-col items-start hidden sm:flex">
                  {" "}
                  <span className="text-sm font-semibold text-gray-700 leading-tight">
                    {" "}
                    {user?.username || "Admin"}{" "}
                  </span>{" "}
                  <span className="text-xs text-gray-500">
                    {user?.role === "BOSS" ? "Sếp tổng" : user?.role === "ADMIN" ? "Quản trị viên" : "Nhân viên"}
                  </span>{" "}
                </div>{" "}
                <ChevronDown
                  size={16}
                  className={`text-gray-400 transition-transform ${userMenuOpen ? "rotate-180" : ""}`}
                />{" "}
              </button>{" "}
              {}{" "}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
                  {" "}
                  <div className="px-4 py-3 border-b border-gray-100 sm:hidden">
                    {" "}
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {" "}
                      {user?.username || "Admin"}{" "}
                    </p>{" "}
                    <p className="text-xs text-gray-500 truncate">
                      {user?.role === "BOSS" ? "Sếp tổng" : user?.role === "ADMIN" ? "Quản trị viên" : "Nhân viên"}
                    </p>{" "}
                  </div>{" "}
                  <div className="py-1">
                    {" "}
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        setShowProfile(true);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                    >
                      {" "}
                      <User size={16} className="text-gray-400" /> Hồ sơ cá
                      nhân{" "}
                    </button>{" "}
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        setShowChangePass(true);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                    >
                      {" "}
                      <Key size={16} className="text-gray-400" /> Đổi mật
                      khẩu{" "}
                    </button>
                    {user?.role !== "USER" && (
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          navigate("/settings");
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                      >
                        <SettingsIcon size={16} className="text-gray-400" /> Cài đặt hệ thống
                      </button>
                    )}
                  </div>{" "}
                  <div className="py-1 border-t border-gray-100">
                    {" "}
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        handleLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                    >
                      {" "}
                      <LogOut size={16} className="text-red-500" /> Đăng
                      xuất{" "}
                    </button>{" "}
                  </div>{" "}
                </div>
              )}{" "}
            </div>{" "}
          </div>{" "}
        </header>{" "}
        {}{" "}
        <main className="flex-1 overflow-auto p-6 bg-gray-50 print:bg-white print:p-0">
          {" "}
          <Outlet />{" "}
        </main>{" "}
      </div>{" "}
      {}{" "}
      <ProfileModal
        open={showProfile}
        onClose={() => setShowProfile(false)}
        user={user}
      />{" "}
      <ChangePasswordModal
        open={showChangePass}
        onClose={() => setShowChangePass(false)}
      />{" "}
    </div>
  );
}
