/* src/pages/accounting/ChartOfAccounts.jsx */
import { useState, useEffect } from "react";

export default function ChartOfAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({
    code: "",
    name: "",
    type: "Asset",
    category: "Current Asset",
    parentAccount: "",
    openingBalance: 0,
    openingBalanceDate: new Date().toISOString().split('T')[0],
    currency: "INR",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    description: "",
    status: "Active",
    isGroup: false,
    taxRelated: false,
    reconciliationRequired: false
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [expandedGroups, setExpandedGroups] = useState({});

  // Account Types and Categories
  const accountTypes = {
    Asset: {
      icon: "fa-building",
      color: "blue",
      categories: ["Current Asset", "Fixed Asset", "Non-Current Asset", "Intangible Asset", "Bank Account", "Cash Account", "Inventory Asset", "Receivables"]
    },
    Liability: {
      icon: "fa-hand-holding-usd",
      color: "orange",
      categories: ["Current Liability", "Non-Current Liability", "Credit Card", "Payables", "Loans", "Tax Payable"]
    },
    Equity: {
      icon: "fa-chart-line",
      color: "purple",
      categories: ["Capital Account", "Retained Earnings", "Drawings", "Reserves", "Share Capital"]
    },
    Income: {
      icon: "fa-arrow-up",
      color: "green",
      categories: ["Operating Revenue", "Non-Operating Revenue", "Sales Income", "Service Income", "Interest Income", "Discount Received"]
    },
    Expense: {
      icon: "fa-arrow-down",
      color: "red",
      categories: ["Operating Expense", "Non-Operating Expense", "Cost of Goods Sold", "Administrative Expense", "Selling Expense", "Depreciation", "Tax Expense", "Interest Expense"]
    }
  };

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("chart_of_accounts")) || [];
    if (saved.length === 0) {
      // Create default Chart of Accounts
      const defaultAccounts = getDefaultAccounts();
      setAccounts(defaultAccounts);
      localStorage.setItem("chart_of_accounts", JSON.stringify(defaultAccounts));
    } else {
      setAccounts(saved);
    }
  }, []);

  useEffect(() => {
    if (accounts.length > 0) {
      localStorage.setItem("chart_of_accounts", JSON.stringify(accounts));
    }
  }, [accounts]);

  const getDefaultAccounts = () => {
    return [
      // Assets
      { id: "ACC1", code: "1010", name: "Cash in Hand", type: "Asset", category: "Cash Account", parentAccount: "", openingBalance: 50000, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC2", code: "1020", name: "Bank Account - Main", type: "Asset", category: "Bank Account", parentAccount: "", openingBalance: 500000, status: "Active", isGroup: false, bankName: "SBI", accountNumber: "1234567890", ifscCode: "SBIN0012345", createdAt: new Date().toISOString() },
      { id: "ACC3", code: "1100", name: "Accounts Receivable", type: "Asset", category: "Receivables", parentAccount: "", openingBalance: 0, status: "Active", isGroup: true, reconciliationRequired: true, createdAt: new Date().toISOString() },
      { id: "ACC4", code: "1200", name: "Inventory", type: "Asset", category: "Inventory Asset", parentAccount: "", openingBalance: 250000, status: "Active", isGroup: true, createdAt: new Date().toISOString() },
      { id: "ACC5", code: "1500", name: "Furniture & Fixtures", type: "Asset", category: "Fixed Asset", parentAccount: "", openingBalance: 100000, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC6", code: "1600", name: "Computer Equipment", type: "Asset", category: "Fixed Asset", parentAccount: "", openingBalance: 150000, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      
      // Liabilities
      { id: "ACC7", code: "2010", name: "Accounts Payable", type: "Liability", category: "Payables", parentAccount: "", openingBalance: 0, status: "Active", isGroup: true, reconciliationRequired: true, createdAt: new Date().toISOString() },
      { id: "ACC8", code: "2020", name: "GST Payable", type: "Liability", category: "Tax Payable", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, taxRelated: true, createdAt: new Date().toISOString() },
      { id: "ACC9", code: "2030", name: "TDS Payable", type: "Liability", category: "Tax Payable", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, taxRelated: true, createdAt: new Date().toISOString() },
      { id: "ACC10", code: "2100", name: "Bank Loan", type: "Liability", category: "Loans", parentAccount: "", openingBalance: 1000000, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      
      // Equity
      { id: "ACC11", code: "3010", name: "Capital Account", type: "Equity", category: "Capital Account", parentAccount: "", openingBalance: 1500000, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC12", code: "3020", name: "Retained Earnings", type: "Equity", category: "Retained Earnings", parentAccount: "", openingBalance: 250000, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      
      // Income
      { id: "ACC13", code: "4010", name: "Sales - Products", type: "Income", category: "Sales Income", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC14", code: "4020", name: "Sales - Services", type: "Income", category: "Service Income", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC15", code: "4030", name: "Discount Received", type: "Income", category: "Discount Received", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC16", code: "4040", name: "Interest Income", type: "Income", category: "Interest Income", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      
      // Expenses
      { id: "ACC17", code: "5010", name: "Cost of Goods Sold", type: "Expense", category: "Cost of Goods Sold", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC18", code: "5020", name: "Salary Expense", type: "Expense", category: "Operating Expense", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC19", code: "5030", name: "Rent Expense", type: "Expense", category: "Operating Expense", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC20", code: "5040", name: "Utilities Expense", type: "Expense", category: "Operating Expense", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC21", code: "5050", name: "Marketing Expense", type: "Expense", category: "Selling Expense", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC22", code: "5060", name: "Office Supplies", type: "Expense", category: "Administrative Expense", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC23", code: "5070", name: "Depreciation Expense", type: "Expense", category: "Depreciation", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, createdAt: new Date().toISOString() },
      { id: "ACC24", code: "5080", name: "Tax Expense", type: "Expense", category: "Tax Expense", parentAccount: "", openingBalance: 0, status: "Active", isGroup: false, taxRelated: true, createdAt: new Date().toISOString() }
    ];
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  };

  const handleSubmit = () => {
    if (!form.code || !form.name) {
      alert("Please fill required fields: Code and Name");
      return;
    }

    if (editId) {
      const updated = accounts.map(acc => acc.id === editId ? 
        { ...form, id: editId, updatedAt: new Date().toISOString() } : acc
      );
      setAccounts(updated);
      setEditId(null);
    } else {
      const newAccount = {
        ...form,
        id: `ACC${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setAccounts([...accounts, newAccount]);
    }
    resetForm();
    setShowForm(false);
  };

  const resetForm = () => {
    setForm({
      code: "",
      name: "",
      type: "Asset",
      category: "Current Asset",
      parentAccount: "",
      openingBalance: 0,
      openingBalanceDate: new Date().toISOString().split('T')[0],
      currency: "INR",
      bankName: "",
      accountNumber: "",
      ifscCode: "",
      description: "",
      status: "Active",
      isGroup: false,
      taxRelated: false,
      reconciliationRequired: false
    });
  };

  const handleEdit = (account) => {
    setForm(account);
    setEditId(account.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete account "${name}"? This may affect existing transactions.`)) {
      setAccounts(accounts.filter(acc => acc.id !== id));
    }
  };

  const toggleGroup = (id) => {
    setExpandedGroups(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredAccounts = accounts.filter(acc => {
    const matchesSearch = acc.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          acc.code?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "All" || acc.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getAccountsByType = (type) => {
    return filteredAccounts.filter(acc => acc.type === type);
  };

  const calculateTotalByType = (type) => {
    return accounts.filter(acc => acc.type === type).reduce((sum, acc) => sum + (acc.openingBalance || 0), 0);
  };

  const totalAssets = calculateTotalByType("Asset");
  const totalLiabilities = calculateTotalByType("Liability");
  const totalEquity = calculateTotalByType("Equity");
  const totalIncome = calculateTotalByType("Income");
  const totalExpenses = calculateTotalByType("Expense");

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-chart-line"></i> Chart of Accounts
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Manage your financial accounts and ledger structure</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'Add Account'}
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <div style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)', borderRadius: '16px', padding: '20px', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><i className="fas fa-building" style={{ fontSize: '24px', opacity: 0.8 }}></i></div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>₹{totalAssets.toLocaleString()}</div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '14px', opacity: 0.9 }}>Total Assets</div>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', borderRadius: '16px', padding: '20px', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><i className="fas fa-hand-holding-usd" style={{ fontSize: '24px', opacity: 0.8 }}></i></div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>₹{totalLiabilities.toLocaleString()}</div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '14px', opacity: 0.9 }}>Total Liabilities</div>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)', borderRadius: '16px', padding: '20px', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><i className="fas fa-chart-line" style={{ fontSize: '24px', opacity: 0.8 }}></i></div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>₹{totalEquity.toLocaleString()}</div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '14px', opacity: 0.9 }}>Total Equity</div>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: '16px', padding: '20px', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><i className="fas fa-arrow-up" style={{ fontSize: '24px', opacity: 0.8 }}></i></div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>₹{totalIncome.toLocaleString()}</div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '14px', opacity: 0.9 }}>Total Income</div>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', borderRadius: '16px', padding: '20px', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><i className="fas fa-arrow-down" style={{ fontSize: '24px', opacity: 0.8 }}></i></div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>₹{totalExpenses.toLocaleString()}</div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '14px', opacity: 0.9 }}>Total Expenses</div>
        </div>
      </div>

      {/* Search and Filter */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <i className="fas fa-search" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
          <input type="text" placeholder="Search by account name or code..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '12px 12px 12px 40px', border: '1px solid #e2e8f0', borderRadius: '40px', fontSize: '14px' }} />
        </div>
        <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)} style={{ padding: '12px 20px', borderRadius: '40px', border: '1px solid #e2e8f0', background: 'white' }}>
          <option value="All">All Account Types</option>
          <option value="Asset">Assets</option>
          <option value="Liability">Liabilities</option>
          <option value="Equity">Equity</option>
          <option value="Income">Income</option>
          <option value="Expense">Expenses</option>
        </select>
        <button onClick={() => { setSearchTerm(""); setSelectedType("All"); }} style={{ background: '#f1f5f9', border: 'none', padding: '12px 20px', borderRadius: '40px', cursor: 'pointer' }}>
          <i className="fas fa-undo-alt"></i> Reset
        </button>
      </div>

      {/* Account Form */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>
            <i className="fas fa-book"></i> {editId ? 'Edit Account' : 'Add New Account'}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Account Code *</label>
              <input type="text" name="code" value={form.code} onChange={handleChange} placeholder="e.g., 1010" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Account Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g., Cash in Hand" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Account Type</label>
              <select name="type" value={form.type} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                <option value="Asset">Asset</option>
                <option value="Liability">Liability</option>
                <option value="Equity">Equity</option>
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Category</label>
              <select name="category" value={form.category} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                {form.type && accountTypes[form.type]?.categories.map(cat => <option key={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Opening Balance (₹)</label>
              <input type="number" name="openingBalance" value={form.openingBalance} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Opening Balance Date</label>
              <input type="date" name="openingBalanceDate" value={form.openingBalanceDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            {form.type === "Asset" && form.category === "Bank Account" && (
              <>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Bank Name</label>
                  <input type="text" name="bankName" value={form.bankName} onChange={handleChange} placeholder="Bank name" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Account Number</label>
                  <input type="text" name="accountNumber" value={form.accountNumber} onChange={handleChange} placeholder="Account number" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>IFSC Code</label>
                  <input type="text" name="ifscCode" value={form.ifscCode} onChange={handleChange} placeholder="IFSC code" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                </div>
              </>
            )}
            <div style={{ gridColumn: '1/-1' }}>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Description</label>
              <textarea name="description" rows="2" value={form.description} onChange={handleChange} placeholder="Account description" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" name="isGroup" checked={form.isGroup} onChange={handleChange} />
                <span style={{ fontWeight: '600' }}>Is Group Account (Header)</span>
              </label>
            </div>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" name="taxRelated" checked={form.taxRelated} onChange={handleChange} />
                <span style={{ fontWeight: '600' }}>Tax Related Account</span>
              </label>
            </div>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" name="reconciliationRequired" checked={form.reconciliationRequired} onChange={handleChange} />
                <span style={{ fontWeight: '600' }}>Requires Reconciliation</span>
              </label>
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Status</label>
              <select name="status" value={form.status} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                <option>Active</option><option>Inactive</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}>Save Account</button>
            <button onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', border: 'none', padding: '12px 32px', borderRadius: '40px', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Accounts Table by Type */}
      {Object.entries(accountTypes).map(([type, config]) => {
        const typeAccounts = getAccountsByType(type);
        if (typeAccounts.length === 0) return null;
        
        return (
          <div key={type} style={{ marginBottom: '32px', background: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ background: `linear-gradient(135deg, var(--${config.color}-500), var(--${config.color}-600))`, padding: '16px 24px', color: 'white' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
                <i className={`fas ${config.icon} mr-2`}></i>
                {type}s ({typeAccounts.length})
              </h3>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ padding: '16px', textAlign: 'left' }}>Code</th>
                    <th style={{ padding: '16px', textAlign: 'left' }}>Account Name</th>
                    <th style={{ padding: '16px', textAlign: 'left' }}>Category</th>
                    <th style={{ padding: '16px', textAlign: 'right' }}>Opening Balance</th>
                    <th style={{ padding: '16px', textAlign: 'center' }}>Status</th>
                    <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {typeAccounts.map(account => (
                    <tr key={account.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#fafbff'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '16px' }}>
                        <code style={{ background: '#f1f5f9', padding: '4px 8px', borderRadius: '6px', fontSize: '12px' }}>{account.code}</code>
                      </td>
                      <td style={{ padding: '16px' }}>
                        <span style={{ fontWeight: account.isGroup ? '700' : '500' }}>{account.name}</span>
                        {account.isGroup && <span style={{ marginLeft: '8px', fontSize: '10px', background: '#e0e7ff', color: '#4f46e5', padding: '2px 6px', borderRadius: '12px' }}>Group</span>}
                        {account.taxRelated && <span style={{ marginLeft: '8px', fontSize: '10px', background: '#fef3c7', color: '#d97706', padding: '2px 6px', borderRadius: '12px' }}>Tax</span>}
                        {account.reconciliationRequired && <span style={{ marginLeft: '8px', fontSize: '10px', background: '#dcfce7', color: '#15803d', padding: '2px 6px', borderRadius: '12px' }}>Reconcilable</span>}
                        {account.bankName && <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>{account.bankName} - {account.accountNumber}</div>}
                      </td>
                      <td style={{ padding: '16px', color: '#64748b', fontSize: '13px' }}>{account.category}</td>
                      <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600', color: type === 'Asset' ? '#059669' : type === 'Liability' ? '#d97706' : '#475569' }}>
                        {type === 'Asset' || type === 'Expense' ? 'Dr ' : 'Cr '}₹{(account.openingBalance || 0).toLocaleString()}
                      </td>
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '40px', fontSize: '11px', fontWeight: '600', background: account.status === 'Active' ? '#dcfce7' : '#fee2e2', color: account.status === 'Active' ? '#15803d' : '#991b1b' }}>
                          {account.status}
                        </span>
                      </td>
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        <button onClick={() => handleEdit(account)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }}>
                          <i className="fas fa-edit"></i> Edit
                        </button>
                        <button onClick={() => handleDelete(account.id, account.name)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }}>
                          <i className="fas fa-trash"></i> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                    <td colSpan="3" style={{ padding: '12px 16px', fontWeight: '600' }}>Total {type}s</td>
                    <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: '700', color: '#1e293b' }}>
                      {type === 'Asset' || type === 'Expense' ? 'Dr ' : 'Cr '}₹{typeAccounts.reduce((sum, acc) => sum + (acc.openingBalance || 0), 0).toLocaleString()}
                    </td>
                    <td colSpan="2"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        );
      })}

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        :root {
          --blue-500: #3b82f6;
          --blue-600: #2563eb;
          --orange-500: #f59e0b;
          --orange-600: #d97706;
          --purple-500: #8b5cf6;
          --purple-600: #7c3aed;
          --green-500: #10b981;
          --green-600: #059669;
          --red-500: #ef4444;
          --red-600: #dc2626;
        }
      `}</style>
    </div>
  );
}