/* src/pages/stock/StockLedger.jsx */
import { useState, useEffect } from "react";

export default function StockLedger() {
  const [items, setItems] = useState([]);
  const [stockEntries, setStockEntries] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [ledgerData, setLedgerData] = useState([]);
  const [summary, setSummary] = useState({
    openingBalance: 0,
    totalInward: 0,
    totalOutward: 0,
    closingBalance: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedItems = JSON.parse(localStorage.getItem("items")) || [];
    setItems(savedItems);
    
    const savedEntries = JSON.parse(localStorage.getItem("stock_entries")) || [];
    setStockEntries(savedEntries);
  };

  const generateLedger = () => {
    if (!selectedItem) {
      alert("Please select an item");
      return;
    }

    // Get all stock entries for the selected item
    const entries = stockEntries.filter(entry => {
      const hasItem = entry.items?.some(item => item.itemId == selectedItem.id);
      const matchesDate = (!startDate || new Date(entry.entryDate) >= new Date(startDate)) &&
                          (!endDate || new Date(entry.entryDate) <= new Date(endDate));
      return hasItem && matchesDate;
    });

    // Calculate opening balance (entries before start date)
    const openingEntries = stockEntries.filter(entry => {
      const hasItem = entry.items?.some(item => item.itemId == selectedItem.id);
      const beforeStartDate = startDate ? new Date(entry.entryDate) < new Date(startDate) : false;
      return hasItem && beforeStartDate;
    });

    let openingBalance = parseFloat(selectedItem.openingStock) || 0;
    
    // Calculate opening balance from previous entries
    for (const entry of openingEntries) {
      const itemEntry = entry.items.find(item => item.itemId == selectedItem.id);
      if (itemEntry) {
        if (entry.type === "Inward") {
          openingBalance += parseFloat(itemEntry.quantity) || 0;
        } else if (entry.type === "Outward") {
          openingBalance -= parseFloat(itemEntry.quantity) || 0;
        }
      }
    }

    // Build ledger transactions
    let runningBalance = openingBalance;
    const transactions = [];

    // Sort entries by date
    const sortedEntries = [...entries].sort((a, b) => new Date(a.entryDate) - new Date(b.entryDate));

    for (const entry of sortedEntries) {
      const itemEntry = entry.items.find(item => item.itemId == selectedItem.id);
      if (itemEntry) {
        const quantity = parseFloat(itemEntry.quantity) || 0;
        const rate = parseFloat(itemEntry.rate) || 0;
        const amount = quantity * rate;
        
        let inward = 0;
        let outward = 0;
        
        if (entry.type === "Inward") {
          inward = quantity;
          runningBalance += quantity;
        } else if (entry.type === "Outward") {
          outward = quantity;
          runningBalance -= quantity;
        }
        
        transactions.push({
          date: entry.entryDate,
          type: entry.type,
          referenceNo: entry.referenceNo,
          inward,
          outward,
          balance: runningBalance,
          rate,
          amount,
          batchNo: itemEntry.batchNo,
          remarks: entry.notes || itemEntry.remarks
        });
      }
    }

    setLedgerData(transactions);
    setSummary({
      openingBalance,
      totalInward: transactions.reduce((sum, t) => sum + t.inward, 0),
      totalOutward: transactions.reduce((sum, t) => sum + t.outward, 0),
      closingBalance: runningBalance
    });
  };

  const resetFilters = () => {
    setStartDate("");
    setEndDate("");
    setSearchTerm("");
    setSelectedItem(null);
    setLedgerData([]);
    setSummary({
      openingBalance: 0,
      totalInward: 0,
      totalOutward: 0,
      closingBalance: 0
    });
  };

  const exportToCSV = () => {
    if (ledgerData.length === 0) {
      alert("No data to export");
      return;
    }

    const headers = ["Date", "Transaction Type", "Reference No.", "Inward", "Outward", "Balance", "Rate", "Amount", "Batch No.", "Remarks"];
    const rows = ledgerData.map(t => [
      new Date(t.date).toLocaleDateString(),
      t.type,
      t.referenceNo || "-",
      t.inward,
      t.outward,
      t.balance,
      t.rate,
      t.amount,
      t.batchNo || "-",
      t.remarks || "-"
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedItem?.name}_stock_ledger.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printLedger = () => {
    const printWindow = window.open('', '_blank', 'width=900,height=600');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Stock Ledger - ${selectedItem?.name}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; margin: 0; }
          .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
          .title { font-size: 20px; font-weight: bold; margin: 0; }
          .subtitle { font-size: 12px; margin: 5px 0; }
          .summary { display: flex; justify-content: space-between; margin: 20px 0; flex-wrap: wrap; }
          .summary-box { width: 22%; padding: 10px; border: 1px solid #ccc; border-radius: 5px; text-align: center; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #000; padding: 8px; text-align: left; font-size: 11px; }
          th { background: #f0f0f0; }
          .footer { text-align: center; margin-top: 30px; font-size: 10px; }
          @media print { body { margin: 0; padding: 10px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">STOCK LEDGER</h1>
          <p class="subtitle">${selectedItem?.name} (${selectedItem?.sku})</p>
          <p class="subtitle">Period: ${startDate || 'Start'} to ${endDate || 'Today'}</p>
        </div>
        <div class="summary">
          <div class="summary-box"><strong>Opening Balance:</strong><br>${summary.openingBalance} ${selectedItem?.unit}</div>
          <div class="summary-box"><strong>Total Inward:</strong><br>${summary.totalInward} ${selectedItem?.unit}</div>
          <div class="summary-box"><strong>Total Outward:</strong><br>${summary.totalOutward} ${selectedItem?.unit}</div>
          <div class="summary-box"><strong>Closing Balance:</strong><br>${summary.closingBalance} ${selectedItem?.unit}</div>
        </div>
        <table>
          <thead>
            <tr><th>Date</th><th>Type</th><th>Reference</th><th>Inward</th><th>Outward</th><th>Balance</th><th>Rate</th><th>Amount</th></tr>
          </thead>
          <tbody>
            ${ledgerData.map(t => `
              <tr>
                <td>${new Date(t.date).toLocaleDateString()}</td>
                <td>${t.type}</td>
                <td>${t.referenceNo || '-'}</td>
                <td style="text-align:right">${t.inward > 0 ? t.inward : '-'}</td>
                <td style="text-align:right">${t.outward > 0 ? t.outward : '-'}</td>
                <td style="text-align:right">${t.balance}</td>
                <td style="text-align:right">${t.rate}</td>
                <td style="text-align:right">${t.amount.toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="footer">
          <p>Generated on: ${new Date().toLocaleString()}</p>
        </div>
        <script>window.print(); setTimeout(() => window.close(), 1000);<\/script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const filteredItems = items.filter(item =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
          <i className="fas fa-chart-line"></i> Stock Ledger
        </h1>
        <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>View detailed stock movement and transaction history</p>
      </div>

      {/* Selection Panel */}
      <div style={{ background: 'white', borderRadius: '20px', padding: '24px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Select Item *</label>
            <div style={{ position: 'relative' }}>
              <i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
              <input 
                type="text" 
                placeholder="Search item by name or SKU..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                style={{ width: '100%', padding: '12px 12px 12px 35px', border: '2px solid #e2e8f0', borderRadius: '12px' }} 
              />
            </div>
            {searchTerm && filteredItems.length > 0 && (
              <div style={{ position: 'absolute', zIndex: 10, background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', maxHeight: '200px', overflow: 'auto', width: 'calc(100% - 40px)', marginTop: '4px' }}>
                {filteredItems.map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => { setSelectedItem(item); setSearchTerm(item.name); }}
                    style={{ padding: '10px 15px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background = 'white'}
                  >
                    <div style={{ fontWeight: '500' }}>{item.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>SKU: {item.sku} | Stock: {item.openingStock || 0} {item.unit}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>From Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
          </div>
          <div>
            <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>To Date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={generateLedger} disabled={!selectedItem} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: selectedItem ? 'pointer' : 'not-allowed', opacity: selectedItem ? 1 : 0.6, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="fas fa-chart-line"></i> Generate Ledger
          </button>
          <button onClick={resetFilters} style={{ background: '#f1f5f9', border: 'none', padding: '12px 24px', borderRadius: '12px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>
            <i className="fas fa-undo-alt"></i> Reset
          </button>
        </div>
      </div>

      {/* Selected Item Info */}
      {selectedItem && (
        <div style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', borderRadius: '16px', padding: '16px 24px', marginBottom: '24px', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Selected Item</div>
              <div style={{ fontSize: '20px', fontWeight: '700' }}>{selectedItem.name}</div>
              <div style={{ fontSize: '13px', opacity: 0.8 }}>SKU: {selectedItem.sku} | Unit: {selectedItem.unit}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Current Stock</div>
              <div style={{ fontSize: '24px', fontWeight: '700' }}>{selectedItem.openingStock || 0} {selectedItem.unit}</div>
            </div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      {ledgerData.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Opening Balance</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#667eea' }}>{summary.openingBalance} {selectedItem?.unit}</div>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Total Inward</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#10b981' }}>+{summary.totalInward} {selectedItem?.unit}</div>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Total Outward</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#ef4444' }}>-{summary.totalOutward} {selectedItem?.unit}</div>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Closing Balance</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#8b5cf6' }}>{summary.closingBalance} {selectedItem?.unit}</div>
          </div>
        </div>
      )}

      {/* Export Buttons */}
      {ledgerData.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginBottom: '16px' }}>
          <button onClick={exportToCSV} style={{ background: '#10b981', border: 'none', padding: '8px 16px', borderRadius: '8px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
            <i className="fas fa-file-excel"></i> Export CSV
          </button>
          <button onClick={printLedger} style={{ background: '#6366f1', border: 'none', padding: '8px 16px', borderRadius: '8px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
            <i className="fas fa-print"></i> Print Ledger
          </button>
        </div>
      )}

      {/* Ledger Table */}
      {ledgerData.length > 0 ? (
        <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '14px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Date</th>
                <th style={{ padding: '14px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Transaction Type</th>
                <th style={{ padding: '14px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Reference No.</th>
                <th style={{ padding: '14px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Inward</th>
                <th style={{ padding: '14px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Outward</th>
                <th style={{ padding: '14px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Balance</th>
                <th style={{ padding: '14px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Rate (₹)</th>
                <th style={{ padding: '14px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Amount (₹)</th>
                <th style={{ padding: '14px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Batch No.</th>
                <th style={{ padding: '14px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {ledgerData.map((transaction, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontSize: '13px' }}>{new Date(transaction.date).toLocaleDateString()}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '500', background: transaction.type === 'Inward' ? '#dcfce7' : '#fee2e2', color: transaction.type === 'Inward' ? '#15803d' : '#991b1b' }}>
                      {transaction.type}
                    </span>
                  </td>
                  <td style={{ padding: '12px', fontSize: '13px' }}>{transaction.referenceNo || '-'}</td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#10b981', fontWeight: '500' }}>{transaction.inward > 0 ? transaction.inward : '-'}</td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#ef4444', fontWeight: '500' }}>{transaction.outward > 0 ? transaction.outward : '-'}</td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: '600' }}>{transaction.balance}</td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>₹{transaction.rate.toLocaleString()}</td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>₹{transaction.amount.toLocaleString()}</td>
                  <td style={{ padding: '12px', fontSize: '12px' }}>{transaction.batchNo || '-'}</td>
                  <td style={{ padding: '12px', fontSize: '12px', maxWidth: '200px', whiteSpace: 'normal' }}>{transaction.remarks || '-'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: '#f8fafc', borderTop: '2px solid #e2e8f0', fontWeight: '600' }}>
                <td colSpan="3" style={{ padding: '12px' }}>Total</td>
                <td style={{ padding: '12px', textAlign: 'right', color: '#10b981' }}>{summary.totalInward}</td>
                <td style={{ padding: '12px', textAlign: 'right', color: '#ef4444' }}>{summary.totalOutward}</td>
                <td style={{ padding: '12px', textAlign: 'right' }}>{summary.closingBalance}</td>
                <td colSpan="4"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : selectedItem && (
        <div style={{ background: 'white', borderRadius: '20px', padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
          <i className="fas fa-chart-line" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
          No stock movements found for this item in the selected period.
          {startDate || endDate ? ' Try changing the date range.' : ' Make stock entries to see ledger.'}
        </div>
      )}

      {!selectedItem && (
        <div style={{ background: 'white', borderRadius: '20px', padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
          <i className="fas fa-box" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
          Select an item and click "Generate Ledger" to view stock movements
        </div>
      )}
    </div>
  );
}