import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { RoleProtectedRoute } from "./components/RoleProtectedRoute";
import { Login } from "./pages/auth/Login";
import { Dashboard } from "./pages/Dashboard";
import { NewAgency } from "./pages/agencies/NewAgency";
import { SearchAgency } from "./pages/agencies/SearchAgency";
import { ImportReceipt } from "./pages/transactions/ImportReceipt";
import { ImportReceiptsList } from "./pages/transactions/ImportReceiptsList";
import { ExportReceipt } from "./pages/transactions/ExportReceipt";
import { ExportReceiptsList } from "./pages/transactions/ExportReceiptsList";
import { PaymentReceipt } from "./pages/transactions/PaymentReceipt";
import { PaymentReceiptsList } from "./pages/transactions/PaymentReceiptsList";
import { SalesReport } from "./pages/reports/SalesReport";
import { DebtReport } from "./pages/reports/DebtReport";
import { InventoryReport } from "./pages/reports/InventoryReport";
import { ActivityLogs } from "./pages/ActivityLogs";
import { Settings } from "./pages/Settings";
import { QuanLyTaiKhoan } from "./pages/accounts/QuanLyTaiKhoan";
export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/",
    Component: ProtectedRoute,
    children: [
      {
        path: "/",
        Component: Layout,
        children: [
          { index: true, Component: Dashboard },
          { path: "agencies/new", Component: NewAgency },
          { path: "agencies/list", Component: SearchAgency },
          { path: "transactions/import", Component: ImportReceipt },
          { path: "transactions/imports", Component: ImportReceiptsList },
          { path: "transactions/export", Component: ExportReceipt },
          { path: "transactions/exports", Component: ExportReceiptsList },
          { path: "transactions/receipt", Component: PaymentReceipt },
          { path: "transactions/receipts", Component: PaymentReceiptsList },
          { path: "reports/sales", element: <RoleProtectedRoute allowedRoles={["BOSS", "ADMIN"]}><SalesReport /></RoleProtectedRoute> },
          { path: "reports/debt", element: <RoleProtectedRoute allowedRoles={["BOSS", "ADMIN"]}><DebtReport /></RoleProtectedRoute> },
          { path: "reports/inventory", Component: InventoryReport },
          { path: "logs", Component: ActivityLogs },
          { path: "settings", Component: Settings },
          { path: "accounts", Component: QuanLyTaiKhoan },
        ],
      },
    ],
  },
]);
