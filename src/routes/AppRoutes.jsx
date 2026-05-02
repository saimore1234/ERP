import { Routes, Route } from "react-router-dom";

// Dashboard
import Dashboard from "../pages/Dashboard";

// 🔥 MASTERS
import CompanyMaster from "../pages/masters/Company/CompanyMaster";
import ItemMaster from "../pages/masters/Item/ItemMaster";
import CustomerMaster from "../pages/masters/Customer/CustomerMaster";
import SupplierMaster from "../pages/masters/Supplier/SupplierMaster";
import ItemGroup from "../pages/masters/Item/ItemGroup";
import Brand from "../pages/masters/Item/Brand";
import WarehouseMaster from "../pages/masters/Warehouse/WarehouseMaster";
import UserMaster from "../pages/masters/User/UserMaster";
import RoleMaster from "../pages/masters/User/RoleMaster";

// Accounting
import JournalEntry from "../pages/accounting/JournalEntry";
import JournalEntry from "../pages/accounting/ChartOfAccounts";
import Ledger from "../pages/accounting/Ledger";
import TrialBalance from "../pages/accounting/TrialBalance";
import ProfitLoss from "../pages/accounting/ProfitLoss";

// Sales
import SalesQuotation from "../pages/sales/SalesQuotation";
import SalesOrder from "../pages/sales/SalesOrder";
import DeliveryNote from "../pages/sales/DeliveryNote";
import SalesInvoice from "../pages/sales/SalesInvoice";
import SalesPayment from "../pages/sales/SalesPayment";

// Purchase
import PurchaseQuotation from "../pages/purchase/PurchaseQuotation";
import PurchaseOrder from "../pages/purchase/PurchaseOrder";
import GoodsReceipt from "../pages/purchase/GoodsReceipt";
import PurchaseInvoice from "../pages/purchase/PurchaseInvoice";

// Stock (⚠️ renamed to avoid conflict)
import StockItemMaster from "../pages/stock/ItemMaster";
import Warehouse from "../pages/stock/Warehouse";
import StockEntry from "../pages/stock/StockEntry";
import StockLedger from "../pages/stock/StockLedger";

// Manufacturing
import BOM from "../pages/manufacturing/BOM";
import Operation from "../pages/manufacturing/Operation";
import WorkOrder from "../pages/manufacturing/WorkOrder";
import ProductionEntry from "../pages/manufacturing/ProductionEntry";

// Admin
import CreateUser from "../pages/Admin/CreateUser";

// Login
import Login from "../pages/Login/Login";

export default function AppRoutes() {
  return (
    <Routes>

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />

      {/* 🔥 MASTERS */}
      <Route path="/masters/Company" element={<CompanyMaster />} />
      <Route path="/masters/item" element={<ItemMaster />} />
      <Route path="/masters/customer" element={<CustomerMaster />} />
      <Route path="/masters/supplier" element={<SupplierMaster />} />
      {/* 🔥 MASTERS NEW */}

<Route path="/masters/item-group" element={<ItemGroup />} />
<Route path="/masters/brand" element={<Brand />} />

<Route path="/masters/warehouse" element={<WarehouseMaster />} />

<Route path="/masters/user" element={<UserMaster />} />
<Route path="/masters/role" element={<RoleMaster />} />

      {/* Accounting */}
      {/* Accounting Routes */}
      <Route path="/accounting/journal" element={<JournalEntry />} />
      <Route path="/accounting/ledger" element={<Ledger />} />
      <Route path="/accounting/trial-balance" element={<TrialBalance />} />
      <Route path="/accounting/profit-loss" element={<ProfitLoss />} />
      <Route path="/accounting/journal" element={<JournalEntry />} />
      <Route path="/accounting/chart-of-accounts" element={<ChartOfAccounts />} />
      <Route path="/accounting/ledger" element={<Ledger />} />
      <Route path="/accounting/trial-balance" element={<TrialBalance />} />
      <Route path="/accounting/profit-loss" element={<ProfitLoss />} />

      {/* Sales */}
      <Route path="/sales/quotation" element={<SalesQuotation />} />
      <Route path="/sales/order" element={<SalesOrder />} />
      <Route path="/sales/delivery" element={<DeliveryNote />} />
      <Route path="/sales/invoice" element={<SalesInvoice />} />
      <Route path="/sales/payment" element={<SalesPayment />} />

      {/* Purchase */}
      <Route path="/purchase/quotation" element={<PurchaseQuotation />} />
      <Route path="/purchase/order" element={<PurchaseOrder />} />
      <Route path="/purchase/receipt" element={<GoodsReceipt />} />
      <Route path="/purchase/invoice" element={<PurchaseInvoice />} />

      {/* Stock */}
      <Route path="/stock/item" element={<StockItemMaster />} />
      <Route path="/stock/warehouse" element={<Warehouse />} />
      <Route path="/stock/entry" element={<StockEntry />} />
      <Route path="/stock/ledger" element={<StockLedger />} />

      {/* Manufacturing */}
      <Route path="/manufacturing/bom" element={<BOM />} />
      <Route path="/manufacturing/operation" element={<Operation />} />
      <Route path="/manufacturing/work-order" element={<WorkOrder />} />
      <Route path="/manufacturing/production-entry" element={<ProductionEntry />} />

      {/* Admin */}
      <Route path="/admin/users" element={<CreateUser />} />

    </Routes>
  );
}