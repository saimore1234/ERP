  /* src/App.js - COMPLETE WITH ALL IMPORTS */
  import { BrowserRouter, useLocation, useNavigate, Routes, Route, Navigate } from "react-router-dom";
  import { useEffect, useState } from "react";
  import Sidebar from "./components/layout/Sidebar";
  import Navbar from "./components/layout/Navbar";
  import Login from "./pages/Login/Login";
  import Dashboard from "./pages/Dashboard";

  import POS from "./pages/pos/POS";

  // Stock - Using your existing files
  import ItemMaster from "./pages/stock/ItemMaster";
  import StockEntry from "./pages/stock/StockEntry";
  import StockLedger from "./pages/stock/StockLedger";
  import Warehouse from "./pages/stock/Warehouse";

  // Sales
  import SalesQuotation from "./pages/sales/SalesQuotation";
  import SalesOrder from "./pages/sales/SalesOrder";
  import SalesPayment from "./pages/sales/SalesPayment";
  import SalesInvoice from "./pages/sales/SalesInvoice";

  // Purchase
  import PurchaseQuotation from "./pages/purchase/PurchaseQuotation";
  import PurchaseOrder from "./pages/purchase/PurchaseOrder";
  import PurchaseInvoice from "./pages/purchase/PurchaseInvoice";
  import GoodsReceipt from "./pages/purchase/GoodsReceipt";

  // Accounting
  import ChartOfAccounts from "./pages/accounting/ChartOfAccounts";
  import JournalEntry from "./pages/accounting/JournalEntry";
  import Ledger from "./pages/accounting/Ledger";

  // Admin
  import UserManagement from "./pages/Admin/CreateUser";

  // Masters
  import CompanyMaster from "./pages/masters/Company/CompanyMaster";
  import CustomerMaster from "./pages/masters/Customer/CustomerMaster";
  import SupplierMaster from "./pages/masters/Supplier/SupplierMaster";
  import ItemGroup from "./pages/masters/Item/ItemGroup";
  import Brand from "./pages/masters/Item/Brand";
  import WarehouseMaster from "./pages/masters/Warehouse/WarehouseMaster";
  import UserMaster from "./pages/masters/User/UserMaster";
  import RoleMaster from "./pages/masters/User/RoleMaster";

  import BOM from "./pages/manufacturing/BOM";
  import Operation from "./pages/manufacturing/Operation";
  import WorkOrder from "./pages/manufacturing/WorkOrder";
  import ProductionEntry from "./pages/manufacturing/ProductionEntry";
  function Layout() {
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
      const saved = localStorage.getItem("sidebarCollapsed");
      return saved === "true";
    });

    const isLoginPage = location.pathname === "/login";
    const isAuth = localStorage.getItem("isAuth");

    useEffect(() => {
      localStorage.setItem("sidebarCollapsed", sidebarCollapsed);
    }, [sidebarCollapsed]);

    useEffect(() => {
      if (!isAuth || isLoginPage) return;

      const timeout = setTimeout(() => {
        localStorage.clear();
        alert("Session expired. Please login again.");
        navigate("/login");
      }, 30 * 60 * 1000);

      return () => clearTimeout(timeout);
    }, [isAuth, isLoginPage, navigate]);

    useEffect(() => {
      if (!isAuth && !isLoginPage) {
        navigate("/login");
      }
    }, [isAuth, isLoginPage, navigate]);

    if (!isAuth && !isLoginPage) {
      return null;
    }

    return (
      <div className="flex bg-gray-50 min-h-screen">
        {!isLoginPage && (
          <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
        )}
        <div 
          className={`flex-1 transition-all duration-300 ${
            !isLoginPage ? (sidebarCollapsed ? "ml-20" : "ml-64") : ""
          }`}
        >
          {!isLoginPage && <Navbar sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed} />}
          <div className="p-6">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />


              <Route path="/pos" element={<POS />} />           
              
              {/* Masters Routes */}
              <Route path="/masters/company-master" element={<CompanyMaster />} />
              <Route path="/masters/item" element={<ItemMaster />} />
              <Route path="/masters/item-group" element={<ItemGroup />} />
              <Route path="/masters/brand" element={<Brand />} />
              <Route path="/masters/customer" element={<CustomerMaster />} />
              <Route path="/masters/supplier" element={<SupplierMaster />} />
              <Route path="/masters/warehouse" element={<WarehouseMaster />} />
              <Route path="/masters/user" element={<UserMaster />} />
              <Route path="/masters/role" element={<RoleMaster />} />
              
              {/* Stock Routes */}
              <Route path="/stock/item" element={<ItemMaster />} />
              <Route path="/stock/entry" element={<StockEntry />} />
              <Route path="/stock/ledger" element={<StockLedger />} />
              <Route path="/stock/warehouse" element={<Warehouse />} />

              {/* Manufacturing Routes */}
              <Route path="/manufacturing/bom" element={<BOM />} />
              <Route path="/manufacturing/operation" element={<Operation />} />
              <Route path="/manufacturing/work-order" element={<WorkOrder />} />
              <Route path="/manufacturing/production-entry" element={<ProductionEntry />} />
              
              
              {/* Sales Routes */}
              <Route path="/sales/quotation" element={<SalesQuotation />} />
              <Route path="/sales/order" element={<SalesOrder />} />
              <Route path="/sales/invoice" element={<SalesInvoice />} />
              <Route path="/sales/payment" element={<SalesPayment />} />
              
              {/* Purchase Routes */}
              <Route path="/purchase/quotation" element={<PurchaseQuotation />} />
              <Route path="/purchase/order" element={<PurchaseOrder />} />
              <Route path="/purchase/invoice" element={<PurchaseInvoice />} />
              <Route path="/purchase/goods-receipt" element={<GoodsReceipt />} />
              
              {/* Accounting Routes */}
              <Route path="/accounting/chart-of-accounts" element={<ChartOfAccounts />} />
              <Route path="/accounting/journal" element={<JournalEntry />} />
              <Route path="/accounting/ledger" element={<Ledger />} />
              <Route path="/accounting/trial-balance" element={<Ledger />} />
              
              {/* Admin Routes */}
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/roles" element={<div className="p-8 text-center"><h1 className="text-2xl">Role Permissions</h1><p className="text-gray-500 mt-2">Coming soon...</p></div>} />
              <Route path="/admin/backup" element={<div className="p-8 text-center"><h1 className="text-2xl">Backup & Restore</h1><p className="text-gray-500 mt-2">Coming soon...</p></div>} />
              
              {/* Reports Routes */}
              <Route path="/reports/sales" element={<div className="p-8 text-center"><h1 className="text-2xl">Sales Report</h1><p className="text-gray-500 mt-2">Coming soon...</p></div>} />
              <Route path="/reports/purchase" element={<div className="p-8 text-center"><h1 className="text-2xl">Purchase Report</h1><p className="text-gray-500 mt-2">Coming soon...</p></div>} />
              <Route path="/reports/stock" element={<div className="p-8 text-center"><h1 className="text-2xl">Stock Report</h1><p className="text-gray-500 mt-2">Coming soon...</p></div>} />
              
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </div>
      </div>
    );
  }

  function App() {
    return (
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    );
  }

  export default App;