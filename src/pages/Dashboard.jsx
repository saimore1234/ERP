/* src/pages/Dashboard.jsx */
import { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalPurchases: 0,
    stockValue: 0,
    totalCustomers: 0,
    totalSuppliers: 0,
    totalItems: 0,
    pendingOrders: 0,
    lowStock: 0
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [purchaseData, setPurchaseData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    // Load data from localStorage
    const salesOrders = JSON.parse(localStorage.getItem("sales_orders")) || [];
    const purchaseOrders = JSON.parse(localStorage.getItem("purchase_orders")) || [];
    const items = JSON.parse(localStorage.getItem("items")) || [];
    const customers = JSON.parse(localStorage.getItem("customers")) || [];
    const suppliers = JSON.parse(localStorage.getItem("suppliers")) || [];
    const salesInvoices = JSON.parse(localStorage.getItem("sales_invoices")) || [];

    // Calculate totals
    const totalSales = salesOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const totalPurchases = purchaseOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const stockValue = items.reduce((sum, item) => sum + ((parseFloat(item.cost) || parseFloat(item.price) || 0) * (parseFloat(item.openingStock) || 0)), 0);
    const pendingOrders = salesOrders.filter(order => order.status === "Draft" || order.status === "Confirmed").length;
    const lowStock = items.filter(item => (parseFloat(item.openingStock) || 0) <= (parseFloat(item.reorderLevel) || 0)).length;

    setStats({
      totalSales,
      totalPurchases,
      stockValue,
      totalCustomers: customers.length,
      totalSuppliers: suppliers.length,
      totalItems: items.length,
      pendingOrders,
      lowStock
    });

    // Generate last 6 months sales data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const last6Months = months.slice(new Date().getMonth() - 5, new Date().getMonth() + 1);
    
    const monthlySales = last6Months.map(month => {
      return salesOrders.filter(order => {
        const orderMonth = new Date(order.orderDate || order.createdAt).getMonth();
        return months[orderMonth] === month;
      }).reduce((sum, order) => sum + (order.total || 0), 0);
    });

    const monthlyPurchases = last6Months.map(month => {
      return purchaseOrders.filter(order => {
        const orderMonth = new Date(order.orderDate || order.createdAt).getMonth();
        return months[orderMonth] === month;
      }).reduce((sum, order) => sum + (order.total || 0), 0);
    });

    setSalesData(monthlySales);
    setPurchaseData(monthlyPurchases);

    // Get recent transactions
    const allTransactions = [
      ...salesOrders.slice(0, 5).map(order => ({ ...order, type: 'Sales Order', icon: 'fa-shopping-cart', color: 'blue' })),
      ...purchaseOrders.slice(0, 5).map(order => ({ ...order, type: 'Purchase Order', icon: 'fa-truck', color: 'green' })),
      ...salesInvoices.slice(0, 5).map(invoice => ({ ...invoice, type: 'Invoice', icon: 'fa-file-invoice', color: 'purple' }))
    ].sort((a, b) => new Date(b.orderDate || b.createdAt || b.invoiceDate) - new Date(a.orderDate || a.createdAt || a.invoiceDate)).slice(0, 8);

    setRecentTransactions(allTransactions);
    setLoading(false);
  };

  // Chart configurations
  const lineChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Sales',
        data: salesData,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgb(59, 130, 246)',
        pointBorderColor: 'white',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Purchases',
        data: purchaseData,
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgb(16, 185, 129)',
        pointBorderColor: 'white',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      }
    ]
  };

  const doughnutData = {
    labels: ['Total Sales', 'Total Purchases'],
    datasets: [
      {
        data: [stats.totalSales, stats.totalPurchases],
        backgroundColor: ['rgb(59, 130, 246)', 'rgb(16, 185, 129)'],
        borderColor: 'white',
        borderWidth: 2,
        hoverOffset: 10,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          boxWidth: 10,
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(context.parsed.y);
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        ticks: {
          callback: function(value) {
            return '₹' + value.toLocaleString();
          }
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          boxWidth: 10,
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.label || '';
            if (label) {
              label += ': ';
            }
            label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(context.raw);
            return label;
          }
        }
      }
    }
  };

  const statCards = [
    { title: 'Total Sales', value: `₹${stats.totalSales.toLocaleString()}`, icon: 'fa-chart-line', color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50', textColor: 'text-blue-600', change: '+12.5%' },
    { title: 'Total Purchases', value: `₹${stats.totalPurchases.toLocaleString()}`, icon: 'fa-shopping-cart', color: 'from-green-500 to-green-600', bgColor: 'bg-green-50', textColor: 'text-green-600', change: '+8.2%' },
    { title: 'Stock Value', value: `₹${stats.stockValue.toLocaleString()}`, icon: 'fa-boxes', color: 'from-purple-500 to-purple-600', bgColor: 'bg-purple-50', textColor: 'text-purple-600', change: '+5.3%' },
    { title: 'Total Customers', value: stats.totalCustomers, icon: 'fa-users', color: 'from-yellow-500 to-yellow-600', bgColor: 'bg-yellow-50', textColor: 'text-yellow-600', change: '+15.2%' },
    { title: 'Total Suppliers', value: stats.totalSuppliers, icon: 'fa-truck', color: 'from-orange-500 to-orange-600', bgColor: 'bg-orange-50', textColor: 'text-orange-600', change: '+3.1%' },
    { title: 'Total Items', value: stats.totalItems, icon: 'fa-box', color: 'from-pink-500 to-pink-600', bgColor: 'bg-pink-50', textColor: 'text-pink-600', change: '+22.5%' },
    { title: 'Pending Orders', value: stats.pendingOrders, icon: 'fa-clock', color: 'from-red-500 to-red-600', bgColor: 'bg-red-50', textColor: 'text-red-600', change: '-2.1%' },
    { title: 'Low Stock Items', value: stats.lowStock, icon: 'fa-exclamation-triangle', color: 'from-amber-500 to-amber-600', bgColor: 'bg-amber-50', textColor: 'text-amber-600', change: '+4.8%' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold mb-2">Welcome back, Admin!</h1>
            <p className="text-blue-100">Here's what's happening with your business today.</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-blue-100">Last updated</p>
            <p className="font-semibold">{new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 p-5 border border-gray-100 group transform hover:-translate-y-1"
          >
            <div className="flex justify-between items-start mb-3">
              <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <i className={`fas ${stat.icon} ${stat.textColor} text-xl`}></i>
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${stat.change.startsWith('+') ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-gray-500 text-sm font-medium mb-1">{stat.title}</h3>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales & Purchase Trend */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              <i className="fas fa-chart-line text-blue-500 mr-2"></i>
              Revenue Trend
            </h3>
            <select className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Last 6 Months</option>
              <option>Last 12 Months</option>
              <option>This Year</option>
            </select>
          </div>
          <div className="h-80">
            <Line data={lineChartData} options={chartOptions} />
          </div>
        </div>

        {/* Sales vs Purchase Doughnut */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            <i className="fas fa-chart-pie text-purple-500 mr-2"></i>
            Sales vs Purchase
          </h3>
          <div className="h-64">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Total Sales</span>
              <span className="font-semibold text-blue-600">₹{stats.totalSales.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm mt-2">
              <span className="text-gray-500">Total Purchases</span>
              <span className="font-semibold text-green-600">₹{stats.totalPurchases.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm mt-2 pt-2 border-t border-gray-100">
              <span className="text-gray-500">Profit Margin</span>
              <span className="font-semibold text-purple-600">
                {stats.totalSales > 0 ? ((stats.totalSales - stats.totalPurchases) / stats.totalSales * 100).toFixed(1) : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-800">
              <i className="fas fa-history text-blue-500 mr-2"></i>
              Recent Transactions
            </h3>
            <button className="text-sm text-blue-600 hover:text-blue-700">View All</button>
          </div>
          <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
            {recentTransactions.map((transaction, index) => (
              <div key={index} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-${transaction.color}-100 flex items-center justify-center`}>
                      <i className={`fas ${transaction.icon} text-${transaction.color}-600`}></i>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{transaction.type}</p>
                      <p className="text-sm text-gray-500">
                        {transaction.customerName || transaction.supplierName || 'N/A'} • {transaction.orderNo || transaction.invoiceNo || 'TRX' + index}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-800">₹{(transaction.total || transaction.amount || 0).toLocaleString()}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(transaction.orderDate || transaction.createdAt || transaction.invoiceDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {recentTransactions.length === 0 && (
              <div className="px-6 py-12 text-center text-gray-400">
                <i className="fas fa-inbox text-4xl mb-3"></i>
                <p>No recent transactions</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">
              <i className="fas fa-bolt text-yellow-500 mr-2"></i>
              Quick Actions
            </h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => window.location.href = '/sales/order'}
                className="group p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl hover:shadow-md transition-all duration-300 text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-500 group-hover:bg-blue-600 transition-colors flex items-center justify-center mb-3">
                  <i className="fas fa-shopping-cart text-white"></i>
                </div>
                <p className="font-semibold text-gray-800">New Sale</p>
                <p className="text-xs text-gray-500 mt-1">Create sales order</p>
              </button>

              <button
                onClick={() => window.location.href = '/purchase/order'}
                className="group p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl hover:shadow-md transition-all duration-300 text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-green-500 group-hover:bg-green-600 transition-colors flex items-center justify-center mb-3">
                  <i className="fas fa-truck text-white"></i>
                </div>
                <p className="font-semibold text-gray-800">New Purchase</p>
                <p className="text-xs text-gray-500 mt-1">Create purchase order</p>
              </button>

              <button
                onClick={() => window.location.href = '/stock/item'}
                className="group p-4 bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl hover:shadow-md transition-all duration-300 text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-purple-500 group-hover:bg-purple-600 transition-colors flex items-center justify-center mb-3">
                  <i className="fas fa-boxes text-white"></i>
                </div>
                <p className="font-semibold text-gray-800">Add Item</p>
                <p className="text-xs text-gray-500 mt-1">Add new product</p>
              </button>

              <button
                onClick={() => window.location.href = '/masters/customer'}
                className="group p-4 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl hover:shadow-md transition-all duration-300 text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-yellow-500 group-hover:bg-yellow-600 transition-colors flex items-center justify-center mb-3">
                  <i className="fas fa-user-plus text-white"></i>
                </div>
                <p className="font-semibold text-gray-800">Add Customer</p>
                <p className="text-xs text-gray-500 mt-1">Register new customer</p>
              </button>

              <button
                onClick={() => window.location.href = '/stock/entry'}
                className="group p-4 bg-gradient-to-br from-cyan-50 to-sky-50 rounded-xl hover:shadow-md transition-all duration-300 text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-cyan-500 group-hover:bg-cyan-600 transition-colors flex items-center justify-center mb-3">
                  <i className="fas fa-arrow-right-arrow-left text-white"></i>
                </div>
                <p className="font-semibold text-gray-800">Stock Entry</p>
                <p className="text-xs text-gray-500 mt-1">Update inventory</p>
              </button>

              <button
                onClick={() => window.location.href = '/reports/sales'}
                className="group p-4 bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl hover:shadow-md transition-all duration-300 text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-pink-500 group-hover:bg-pink-600 transition-colors flex items-center justify-center mb-3">
                  <i className="fas fa-chart-bar text-white"></i>
                </div>
                <p className="font-semibold text-gray-800">Reports</p>
                <p className="text-xs text-gray-500 mt-1">View analytics</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        
        /* Custom scrollbar */
        .overflow-y-auto::-webkit-scrollbar {
          width: 6px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}