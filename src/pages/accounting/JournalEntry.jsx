/* src/pages/accounting/JournalEntry.jsx - CORRECTED */
import { useState, useEffect } from "react";

export default function JournalEntry() {
  const [entries, setEntries] = useState([]);
  const [chartOfAccounts, setChartOfAccounts] = useState([]);
  const [form, setForm] = useState({
    voucherNo: `JV-${Date.now().toString().slice(-8)}`,
    date: new Date().toISOString().split('T')[0],
    narration: "",
    entries: [
      { accountId: "", accountName: "", debit: 0, credit: 0, type: "" }
    ],
    totalDebit: 0,
    totalCredit: 0,
    status: "Draft",
    referenceNo: "",
    referenceType: ""
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Account Types with colors
  const accountTypes = {
    Asset: { color: "#3b82f6", bg: "#dbeafe" },
    Liability: { color: "#f59e0b", bg: "#fef3c7" },
    Equity: { color: "#8b5cf6", bg: "#ede9fe" },
    Income: { color: "#10b981", bg: "#d1fae5" },
    Expense: { color: "#ef4444", bg: "#fee2e2" }
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedEntries = JSON.parse(localStorage.getItem("journal_entries")) || [];
    setEntries(savedEntries);
    
    const savedAccounts = JSON.parse(localStorage.getItem("chart_of_accounts")) || [];
    setChartOfAccounts(savedAccounts);
  };

  useEffect(() => {
    if (entries.length > 0) {
      localStorage.setItem("journal_entries", JSON.stringify(entries));
    }
  }, [entries]);

  const addEntryRow = () => {
    setForm({
      ...form,
      entries: [...form.entries, { accountId: "", accountName: "", debit: 0, credit: 0, type: "" }]
    });
  };

  const removeEntryRow = (index) => {
    if (form.entries.length > 1) {
      const updatedEntries = form.entries.filter((_, i) => i !== index);
      const totals = calculateTotals(updatedEntries);
      setForm({ ...form, entries: updatedEntries, ...totals });
    }
  };

  const handleEntryChange = (index, field, value) => {
    const updatedEntries = [...form.entries];
    
    if (field === 'accountId') {
      const selectedAccount = chartOfAccounts.find(acc => acc.id == value);
      if (selectedAccount) {
        updatedEntries[index].accountId = selectedAccount.id;
        updatedEntries[index].accountName = selectedAccount.name;
        updatedEntries[index].type = selectedAccount.type;
      }
    } else {
      updatedEntries[index][field] = parseFloat(value) || 0;
    }
    
    const totals = calculateTotals(updatedEntries);
    setForm({ ...form, entries: updatedEntries, ...totals });
  };

  const calculateTotals = (entries) => {
    const totalDebit = entries.reduce((sum, entry) => sum + (entry.debit || 0), 0);
    const totalCredit = entries.reduce((sum, entry) => sum + (entry.credit || 0), 0);
    return { totalDebit, totalCredit };
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (form.entries.length < 2) {
      alert("Journal entry must have at least 2 lines");
      return;
    }
    
    if (form.totalDebit !== form.totalCredit) {
      alert(`Journal entry is not balanced! Debit: ${form.totalDebit}, Credit: ${form.totalCredit}. Total Debit must equal Total Credit.`);
      return;
    }
    
    for (const entry of form.entries) {
      if (!entry.accountId) {
        alert("Please select an account for all entries");
        return;
      }
    }
    
    if (form.totalDebit === 0) {
      alert("Please enter debit and credit amounts");
      return;
    }
    
    const journalData = {
      ...form,
      id: editId || `JV${Date.now()}`,
      entries: form.entries.filter(e => e.debit > 0 || e.credit > 0),
      createdAt: new Date().toISOString(),
      createdBy: localStorage.getItem("user") || "System"
    };
    
    if (editId) {
      const updated = entries.map(e => e.id === editId ? journalData : e);
      setEntries(updated);
      setEditId(null);
    } else {
      setEntries([journalData, ...entries]);
    }
    
    resetForm();
    setShowForm(false);
    alert("Journal entry saved successfully!");
  };
  
  const resetForm = () => {
    setForm({
      voucherNo: `JV-${Date.now().toString().slice(-8)}`,
      date: new Date().toISOString().split('T')[0],
      narration: "",
      entries: [{ accountId: "", accountName: "", debit: 0, credit: 0, type: "" }],
      totalDebit: 0,
      totalCredit: 0,
      status: "Draft",
      referenceNo: "",
      referenceType: ""
    });
  };
  
  const handleEdit = (entry) => {
    setForm(entry);
    setEditId(entry.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleDelete = (id, voucherNo) => {
    if (window.confirm(`Delete journal entry "${voucherNo}"? This action cannot be undone.`)) {
      setEntries(entries.filter(e => e.id !== id));
    }
  };
  
  const postEntry = (id) => {
    if (window.confirm("Post this journal entry? This will update the ledger balances.")) {
      setEntries(entries.map(e => e.id === id ? { ...e, status: "Posted", postedAt: new Date().toISOString() } : e));
      alert("Journal entry posted successfully!");
    }
  };
  
  const reverseEntry = (id) => {
    if (window.confirm("Create reversing entry for this journal?")) {
      const originalEntry = entries.find(e => e.id === id);
      if (originalEntry) {
        const reversedEntries = originalEntry.entries.map(e => ({
          accountId: e.accountId,
          accountName: e.accountName,
          debit: e.credit,
          credit: e.debit,
          type: e.type
        }));
        
        const reverseJournal = {
          voucherNo: `RV-${Date.now().toString().slice(-8)}`,
          date: new Date().toISOString().split('T')[0],
          narration: `Reversing entry for ${originalEntry.voucherNo} - ${originalEntry.narration}`,
          entries: reversedEntries,
          totalDebit: originalEntry.totalCredit,
          totalCredit: originalEntry.totalDebit,
          status: "Draft",
          referenceNo: originalEntry.voucherNo,
          referenceType: "Reversal",
          id: `JV${Date.now()}`,
          createdAt: new Date().toISOString(),
          createdBy: localStorage.getItem("user") || "System"
        };
        
        setEntries([reverseJournal, ...entries]);
        alert("Reversing entry created successfully!");
      }
    }
  };
  
  const filteredEntries = entries.filter(e => {
    const matchesSearch = e.voucherNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          e.narration?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = (!startDate || new Date(e.date) >= new Date(startDate)) &&
                        (!endDate || new Date(e.date) <= new Date(endDate));
    return matchesSearch && matchesDate;
  });
  
  const totalEntries = entries.length;
  const postedEntries = entries.filter(e => e.status === "Posted").length;
  const draftEntries = entries.filter(e => e.status === "Draft").length;
  
  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-book"></i> Journal Entries
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Record and manage journal entries for all transactions</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Journal Entry'}
        </button>
      </div>
      
      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-book" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Entries</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalEntries}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Posted</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{postedEntries}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-pencil-alt" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Draft</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{draftEntries}</div>
          </div>
        </div>
      </div>
      
      {/* Journal Entry Form */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>
            <i className="fas fa-pen-alt"></i> {editId ? 'Edit Journal Entry' : 'New Journal Entry'}
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Voucher No.</label>
              <input type="text" name="voucherNo" value={form.voucherNo} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} readOnly />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Entry Date</label>
              <input type="date" name="date" value={form.date} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Reference No.</label>
              <input type="text" name="referenceNo" value={form.referenceNo} onChange={handleChange} placeholder="Invoice/Bill No." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Reference Type</label>
              <select name="referenceType" value={form.referenceType} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                <option value="">None</option>
                <option>Sales Invoice</option><option>Purchase Bill</option><option>Payment</option><option>Receipt</option><option>Contra</option>
              </select>
            </div>
          </div>
          
          {/* Journal Entry Lines */}
          <h4 style={{ marginBottom: '16px' }}>Journal Lines</h4>
          <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '12px', textAlign: 'left', width: '40%' }}>Account</th>
                  <th style={{ padding: '12px', textAlign: 'right', width: '20%' }}>Debit (₹)</th>
                  <th style={{ padding: '12px', textAlign: 'right', width: '20%' }}>Credit (₹)</th>
                  <th style={{ padding: '12px', textAlign: 'center', width: '10%' }}>Type</th>
                  <th style={{ padding: '12px', textAlign: 'center', width: '10%' }}></th>
                </tr>
              </thead>
              <tbody>
                {form.entries.map((entry, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '8px' }}>
                      <select 
                        value={entry.accountId} 
                        onChange={(e) => handleEntryChange(idx, 'accountId', e.target.value)} 
                        style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                      >
                        <option value="">Select Account</option>
                        {chartOfAccounts.filter(acc => acc.status === "Active").map(acc => (
                          <option key={acc.id} value={acc.id}>
                            {acc.code} - {acc.name} ({acc.type})
                          </option>
                        ))}
                      </select>
                      {entry.accountId && (
                        <div style={{ fontSize: '11px', marginTop: '4px', color: accountTypes[entry.type]?.color }}>
                          {entry.type} Account
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '8px' }}>
                      <input 
                        type="number" 
                        value={entry.debit} 
                        onChange={(e) => handleEntryChange(idx, 'debit', e.target.value)} 
                        style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'right' }}
                        placeholder="0.00"
                      />
                    </td>
                    <td style={{ padding: '8px' }}>
                      <input 
                        type="number" 
                        value={entry.credit} 
                        onChange={(e) => handleEntryChange(idx, 'credit', e.target.value)} 
                        style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'right' }}
                        placeholder="0.00"
                      />
                    </td>
                    <td style={{ padding: '8px', textAlign: 'center' }}>
                      {entry.debit > 0 && <span style={{ color: '#059669' }}>Dr</span>}
                      {entry.credit > 0 && <span style={{ color: '#d97706' }}>Cr</span>}
                    </td>
                    <td style={{ padding: '8px', textAlign: 'center' }}>
                      {form.entries.length > 1 && (
                        <button onClick={() => removeEntryRow(idx)} style={{ background: '#fee2e2', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer', color: '#dc2626' }}>
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#f8fafc', borderTop: '2px solid #e2e8f0' }}>
                  <td style={{ padding: '12px', fontWeight: '600' }}>Totals</td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: '700', color: '#059669' }}>₹{form.totalDebit.toLocaleString()}</td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: '700', color: '#d97706' }}>₹{form.totalCredit.toLocaleString()}</td>
                  <td colSpan="2"></td>
                </tr>
                {form.totalDebit !== form.totalCredit && (
                  <tr style={{ background: '#fee2e2' }}>
                    <td colSpan="5" style={{ padding: '12px', textAlign: 'center', color: '#dc2626' }}>
                      ⚠️ Difference: ₹{(form.totalDebit - form.totalCredit).toLocaleString()}
                    </td>
                  </tr>
                )}
              </tfoot>
            </table>
          </div>
          
          <button onClick={addEntryRow} style={{ marginBottom: '16px', background: '#667eea', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>
            <i className="fas fa-plus"></i> Add Line
          </button>
          
          <div>
            <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Narration</label>
            <textarea name="narration" rows="2" value={form.narration} onChange={handleChange} placeholder="Describe the transaction..." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
          </div>
          
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
              <i className="fas fa-save"></i> {editId ? 'Update Entry' : 'Save Entry'}
            </button>
            <button onClick={() => setShowForm(false)} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>
              Cancel
            </button>
          </div>
        </div>
      )}
      
      {/* Filters */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
          <input type="text" placeholder="Search by voucher no, narration..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        </div>
        <input type="date" placeholder="From Date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <input type="date" placeholder="To Date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <button onClick={() => { setSearchTerm(""); setStartDate(""); setEndDate(""); }} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}>
          <i className="fas fa-undo-alt"></i> Reset
        </button>
      </div>
      
      {/* Journal Entries Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left' }}>Voucher No.</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Date</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Narration</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Debit</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Credit</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEntries.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                  <i className="fas fa-book" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                  No journal entries found
                </td>
              </tr>
            ) : (
              filteredEntries.map(entry => (
                <tr key={entry.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#fafbff'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '16px' }}><strong>{entry.voucherNo}</strong></td>
                  <td style={{ padding: '16px' }}>{new Date(entry.date).toLocaleDateString()}</td>
                  <td style={{ padding: '16px', maxWidth: '300px', whiteSpace: 'normal' }}>{entry.narration || '-'}</td>
                  <td style={{ padding: '16px', textAlign: 'right', fontWeight: '500', color: '#059669' }}>₹{entry.totalDebit?.toLocaleString()}</td>
                  <td style={{ padding: '16px', textAlign: 'right', fontWeight: '500', color: '#d97706' }}>₹{entry.totalCredit?.toLocaleString()}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '40px', fontSize: '11px', fontWeight: '600', background: entry.status === 'Posted' ? '#dcfce7' : '#fef3c7', color: entry.status === 'Posted' ? '#15803d' : '#d97706' }}>
                      {entry.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button onClick={() => handleEdit(entry)} style={{ background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }} title="Edit">
                        <i className="fas fa-edit"></i>
                      </button>
                      {entry.status === "Draft" && (
                        <button onClick={() => postEntry(entry.id)} style={{ background: '#dcfce7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#059669' }} title="Post">
                          <i className="fas fa-check-circle"></i>
                        </button>
                      )}
                      <button onClick={() => reverseEntry(entry.id)} style={{ background: '#e0e7ff', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#4f46e5' }} title="Reverse">
                        <i className="fas fa-undo-alt"></i>
                      </button>
                      <button onClick={() => handleDelete(entry.id, entry.voucherNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }} title="Delete">
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
              <td colSpan="3" style={{ padding: '12px 16px', fontWeight: '600' }}>Total</td>
              <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: '700', color: '#059669' }}>
                ₹{filteredEntries.reduce((sum, e) => sum + (e.totalDebit || 0), 0).toLocaleString()}
              </td>
              <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: '700', color: '#d97706' }}>
                ₹{filteredEntries.reduce((sum, e) => sum + (e.totalCredit || 0), 0).toLocaleString()}
              </td>
              <td colSpan="2"></td>
            </tr>
          </tfoot>
        </table>
      </div>
      
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}