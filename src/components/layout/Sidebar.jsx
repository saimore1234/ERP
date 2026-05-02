/* src/components/layout/Sidebar.jsx - COMPLETE WITH MANUFACTURING MODULES */
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FileText,
  ShoppingCart,
  Package,
  Users,
  Menu,
  ChevronDown,
  ChevronRight,
  Boxes,
  UserCircle,
  Truck,
  Building2,
  ClipboardList,
  Receipt,
  Warehouse,
  Settings,
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  DollarSign,
  CreditCard,
  BarChart3,
  LogOut,
  FolderTree,
  Tag,
  MapPin,
  Shield,
  UserCog,
  Briefcase,
  Calculator,
  PieChart,
  ChartLine,
  HandCoins,
  Scale,
  Banknote,
  FileCheck,
  ListChecks,
  Layers,
  ShoppingBag,
  Factory,
  Cpu,
  Settings2,
  Layers2,
  Cog,
  Workflow,
  TruckIcon,
  PackageCheck,
  ClipboardCheck
} from "lucide-react";

export default function Sidebar({ collapsed, setCollapsed }) {
  const location = useLocation();
  const [role, setRole] = useState("Admin");

  // Module toggle state
  const [open, setOpen] = useState({
    masters: true,
    accounting: false,
    sales: false,
    purchase: false,
    stock: false,
    manufacturing: false,
    admin: false,
    reports: false,
  });

  useEffect(() => {
    const userRole = localStorage.getItem("role");
    if (userRole) setRole(userRole);
  }, []);

  const toggle = (key) => {
    setOpen({ ...open, [key]: !open[key] });
  };

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
      isActive(path)
        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
        : "text-gray-300 hover:bg-gray-800 hover:text-white"
    }`;

  const moduleHeaderClass = (moduleActive) =>
    `flex items-center justify-between w-full px-3 py-2.5 rounded-lg transition-all duration-200 cursor-pointer ${
      moduleActive ? "text-blue-400 bg-gray-800/50" : "text-gray-300 hover:bg-gray-800 hover:text-white"
    }`;

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div
      className={`fixed left-0 top-0 h-screen ${
        collapsed ? "w-20" : "w-64"
      } bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white transition-all duration-300 flex flex-col shadow-2xl z-50`}
      style={{ borderRight: "1px solid rgba(59,130,246,0.1)" }}
    >
      {/* Logo Section */}
      <div className="flex justify-between items-center p-4 border-b border-gray-800">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">AI</span>
            </div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              ERP Nexus
            </h2>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`p-2 rounded-lg hover:bg-gray-800 transition-all duration-200 ${
            collapsed ? "mx-auto" : ""
          }`}
        >
          <Menu size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-2">
        {/* Dashboard */}
        <Link to="/dashboard" className={linkClass("/dashboard")}>
          <LayoutDashboard size={18} />
          {!collapsed && <span>Dashboard</span>}
        </Link>

        {/* POS - Point of Sale */}
        <Link to="/pos" className={linkClass("/pos")}>
          <ShoppingBag size={18} />
          {!collapsed && <span>POS</span>}
        </Link>

        {/* MASTERS SECTION */}
        {role === "Admin" && (
          <div className="space-y-1">
            <div
              onClick={() => toggle("masters")}
              className={moduleHeaderClass(open.masters)}
            >
              <div className="flex items-center gap-3">
                <Building2 size={18} />
                {!collapsed && <span>Masters</span>}
              </div>
              {!collapsed && (open.masters ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
            </div>

            {open.masters && !collapsed && (
              <div className="ml-4 space-y-1 border-l-2 border-gray-800 pl-3">
                <Link to="/masters/item" className={linkClass("/masters/item")}>
                  <Boxes size={16} />
                  <span>Item Master</span>
                </Link>
                <Link to="/masters/company-master" className={linkClass("/masters/company-master")}>
                  <Building2 size={16} />
                  <span>Company Master</span>
                </Link>
                <Link to="/masters/item-group" className={linkClass("/masters/item-group")}>
                  <FolderTree size={16} />
                  <span>Item Group</span>
                </Link>
                <Link to="/masters/brand" className={linkClass("/masters/brand")}>
                  <Tag size={16} />
                  <span>Brand Master</span>
                </Link>
                <Link to="/masters/customer" className={linkClass("/masters/customer")}>
                  <UserCircle size={16} />
                  <span>Customer Master</span>
                </Link>
                <Link to="/masters/supplier" className={linkClass("/masters/supplier")}>
                  <Truck size={16} />
                  <span>Supplier Master</span>
                </Link>
                <Link to="/masters/warehouse" className={linkClass("/masters/warehouse")}>
                  <MapPin size={16} />
                  <span>Warehouse Master</span>
                </Link>
                <Link to="/masters/user" className={linkClass("/masters/user")}>
                  <UserCog size={16} />
                  <span>User Master</span>
                </Link>
                <Link to="/masters/role" className={linkClass("/masters/role")}>
                  <Shield size={16} />
                  <span>Role Master</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ACCOUNTING SECTION */}
        {(role === "Admin" || role === "Accountant") && (
          <div className="space-y-1">
            <div
              onClick={() => toggle("accounting")}
              className={moduleHeaderClass(open.accounting)}
            >
              <div className="flex items-center gap-3">
                <Calculator size={18} />
                {!collapsed && <span>Accounting</span>}
              </div>
              {!collapsed && (open.accounting ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
            </div>

            {open.accounting && !collapsed && (
              <div className="ml-4 space-y-1 border-l-2 border-gray-800 pl-3">
                <Link to="/accounting/journal" className={linkClass("/accounting/journal")}>
                  <FileText size={16} />
                  <span>Journal Entry</span>
                </Link>
                <Link to="/accounting/chart-of-accounts" className={linkClass("/accounting/chart-of-accounts")}>
                  <FileText size={16} />
                  <span>Chart of Accounts</span>
                </Link>
                <Link to="/accounting/ledger" className={linkClass("/accounting/ledger")}>
                  <ClipboardList size={16} />
                  <span>General Ledger</span>
                </Link>
                <Link to="/accounting/trial-balance" className={linkClass("/accounting/trial-balance")}>
                  <Scale size={16} />
                  <span>Trial Balance</span>
                </Link>
                <Link to="/accounting/profit-loss" className={linkClass("/accounting/profit-loss")}>
                  <ChartLine size={16} />
                  <span>Profit & Loss</span>
                </Link>
                <Link to="/accounting/balance-sheet" className={linkClass("/accounting/balance-sheet")}>
                  <PieChart size={16} />
                  <span>Balance Sheet</span>
                </Link>
                <Link to="/accounting/cash-flow" className={linkClass("/accounting/cash-flow")}>
                  <Banknote size={16} />
                  <span>Cash Flow</span>
                </Link>
                <Link to="/accounting/bank-reconciliation" className={linkClass("/accounting/bank-reconciliation")}>
                  <FileCheck size={16} />
                  <span>Bank Reconciliation</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* SALES SECTION */}
        {(role === "Admin" || role === "Sales") && (
          <div className="space-y-1">
            <div
              onClick={() => toggle("sales")}
              className={moduleHeaderClass(open.sales)}
            >
              <div className="flex items-center gap-3">
                <TrendingUp size={18} />
                {!collapsed && <span>Sales</span>}
              </div>
              {!collapsed && (open.sales ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
            </div>

            {open.sales && !collapsed && (
              <div className="ml-4 space-y-1 border-l-2 border-gray-800 pl-3">
                <Link to="/sales/quotation" className={linkClass("/sales/quotation")}>
                  <FileText size={16} />
                  <span>Quotation</span>
                </Link>
                <Link to="/sales/order" className={linkClass("/sales/order")}>
                  <ShoppingCart size={16} />
                  <span>Sales Order</span>
                </Link>
                <Link to="/sales/invoice" className={linkClass("/sales/invoice")}>
                  <Receipt size={16} />
                  <span>Sales Invoice</span>
                </Link>
                <Link to="/sales/payment" className={linkClass("/sales/payment")}>
                  <HandCoins size={16} />
                  <span>Sales Payment</span>
                </Link>
                <Link to="/sales/delivery-note" className={linkClass("/sales/delivery-note")}>
                  <Truck size={16} />
                  <span>Delivery Note</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* PURCHASE SECTION */}
        {(role === "Admin" || role === "Purchase") && (
          <div className="space-y-1">
            <div
              onClick={() => toggle("purchase")}
              className={moduleHeaderClass(open.purchase)}
            >
              <div className="flex items-center gap-3">
                <DollarSign size={18} />
                {!collapsed && <span>Purchase</span>}
              </div>
              {!collapsed && (open.purchase ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
            </div>

            {open.purchase && !collapsed && (
              <div className="ml-4 space-y-1 border-l-2 border-gray-800 pl-3">
                <Link to="/purchase/quotation" className={linkClass("/purchase/quotation")}>
                  <FileText size={16} />
                  <span>Purchase RFQ</span>
                </Link>
                <Link to="/purchase/order" className={linkClass("/purchase/order")}>
                  <ShoppingCart size={16} />
                  <span>Purchase Order</span>
                </Link>
                <Link to="/purchase/invoice" className={linkClass("/purchase/invoice")}>
                  <Receipt size={16} />
                  <span>Purchase Bill</span>
                </Link>
                <Link to="/purchase/goods-receipt" className={linkClass("/purchase/goods-receipt")}>
                  <PackageCheck size={16} />
                  <span>Goods Receipt</span>
                </Link>
                <Link to="/purchase/payment" className={linkClass("/purchase/payment")}>
                  <HandCoins size={16} />
                  <span>Purchase Payment</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* STOCK / INVENTORY SECTION */}
        {(role === "Admin" || role === "Inventory") && (
          <div className="space-y-1">
            <div
              onClick={() => toggle("stock")}
              className={moduleHeaderClass(open.stock)}
            >
              <div className="flex items-center gap-3">
                <Package size={18} />
                {!collapsed && <span>Inventory</span>}
              </div>
              {!collapsed && (open.stock ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
            </div>

            {open.stock && !collapsed && (
              <div className="ml-4 space-y-1 border-l-2 border-gray-800 pl-3">
                <Link to="/stock/item" className={linkClass("/stock/item")}>
                  <Boxes size={16} />
                  <span>Item Master</span>
                </Link>
                <Link to="/stock/entry" className={linkClass("/stock/entry")}>
                  <Warehouse size={16} />
                  <span>Stock Entry</span>
                </Link>
                <Link to="/stock/ledger" className={linkClass("/stock/ledger")}>
                  <ClipboardList size={16} />
                  <span>Stock Ledger</span>
                </Link>
                <Link to="/stock/transfer" className={linkClass("/stock/transfer")}>
                  <Layers size={16} />
                  <span>Stock Transfer</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* MANUFACTURING SECTION */}
        {(role === "Admin" || role === "Manufacturing") && (
          <div className="space-y-1">
            <div
              onClick={() => toggle("manufacturing")}
              className={moduleHeaderClass(open.manufacturing)}
            >
              <div className="flex items-center gap-3">
                <Factory size={18} />
                {!collapsed && <span>Manufacturing</span>}
              </div>
              {!collapsed && (open.manufacturing ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
            </div>

            {open.manufacturing && !collapsed && (
              <div className="ml-4 space-y-1 border-l-2 border-gray-800 pl-3">
                <Link to="/manufacturing/bom" className={linkClass("/manufacturing/bom")}>
                  <Cpu size={16} />
                  <span>Bill of Materials</span>
                </Link>
                <Link to="/manufacturing/operation" className={linkClass("/manufacturing/operation")}>
                  <Settings2 size={16} />
                  <span>Operations</span>
                </Link>
                <Link to="/manufacturing/work-order" className={linkClass("/manufacturing/work-order")}>
                  <ClipboardCheck size={16} />
                  <span>Work Orders</span>
                </Link>
                <Link to="/manufacturing/production-entry" className={linkClass("/manufacturing/production-entry")}>
                  <Factory size={16} />
                  <span>Production Entry</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* REPORTS SECTION */}
        {(role === "Admin" || role === "Accountant") && (
          <div className="space-y-1">
            <div
              onClick={() => toggle("reports")}
              className={moduleHeaderClass(open.reports)}
            >
              <div className="flex items-center gap-3">
                <BarChart3 size={18} />
                {!collapsed && <span>Reports</span>}
              </div>
              {!collapsed && (open.reports ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
            </div>

            {open.reports && !collapsed && (
              <div className="ml-4 space-y-1 border-l-2 border-gray-800 pl-3">
                <Link to="/reports/sales" className={linkClass("/reports/sales")}>
                  <TrendingUp size={16} />
                  <span>Sales Report</span>
                </Link>
                <Link to="/reports/purchase" className={linkClass("/reports/purchase")}>
                  <DollarSign size={16} />
                  <span>Purchase Report</span>
                </Link>
                <Link to="/reports/stock" className={linkClass("/reports/stock")}>
                  <Package size={16} />
                  <span>Stock Report</span>
                </Link>
                <Link to="/reports/financial" className={linkClass("/reports/financial")}>
                  <PieChart size={16} />
                  <span>Financial Report</span>
                </Link>
                <Link to="/reports/tax" className={linkClass("/reports/tax")}>
                  <FileCheck size={16} />
                  <span>Tax Report</span>
                </Link>
                <Link to="/reports/production" className={linkClass("/reports/production")}>
                  <Factory size={16} />
                  <span>Production Report</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ADMIN SECTION */}
        {role === "Admin" && (
          <div className="space-y-1">
            <div
              onClick={() => toggle("admin")}
              className={moduleHeaderClass(open.admin)}
            >
              <div className="flex items-center gap-3">
                <Settings size={18} />
                {!collapsed && <span>Administration</span>}
              </div>
              {!collapsed && (open.admin ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
            </div>

            {open.admin && !collapsed && (
              <div className="ml-4 space-y-1 border-l-2 border-gray-800 pl-3">
                <Link to="/admin/users" className={linkClass("/admin/users")}>
                  <Users size={16} />
                  <span>User Management</span>
                </Link>
                <Link to="/admin/roles" className={linkClass("/admin/roles")}>
                  <CreditCard size={16} />
                  <span>Role Permissions</span>
                </Link>
                <Link to="/admin/company" className={linkClass("/admin/company")}>
                  <Building2 size={16} />
                  <span>Company Settings</span>
                </Link>
                <Link to="/admin/backup" className={linkClass("/admin/backup")}>
                  <Settings size={16} />
                  <span>Backup & Restore</span>
                </Link>
                <Link to="/admin/audit-logs" className={linkClass("/admin/audit-logs")}>
                  <ListChecks size={16} />
                  <span>Audit Logs</span>
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Footer / User Info with Logout */}
      <div className="p-4 border-t border-gray-800">
        {!collapsed ? (
          <>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  {role === "Admin" ? "A" : role === "Accountant" ? "Ac" : role === "Sales" ? "S" : role === "Purchase" ? "P" : role === "Manufacturing" ? "M" : "U"}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{role || "User"}</p>
                <p className="text-xs text-gray-400">
                  {role === "Admin" ? "Administrator" : 
                   role === "Accountant" ? "Finance Team" : 
                   role === "Sales" ? "Sales Team" :
                   role === "Purchase" ? "Purchase Team" :
                   role === "Manufacturing" ? "Production Team" : "User"}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2 rounded-lg transition-all duration-200 text-gray-300 hover:bg-red-600 hover:text-white"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex justify-center">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  {role === "Admin" ? "A" : role === "Accountant" ? "Ac" : role === "Sales" ? "S" : "U"}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex justify-center p-2 rounded-lg transition-all duration-200 text-gray-300 hover:bg-red-600 hover:text-white"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}