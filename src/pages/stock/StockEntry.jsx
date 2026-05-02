/* src/pages/stock/StockEntry.jsx - CORRECTED */
import { useState, useEffect } from "react";

export default function StockEntry() {
  const [entries, setEntries] = useState([]);
  const [items, setItems] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [form, setForm] = useState({
    entryNo: `SE-${Date.now().toString().slice(-8)}`,
    entryDate: new Date().toISOString().split('T')[0],
    type: "Inward",
    items: [{ itemId: "", itemName: "", sku: "", quantity: 1, rate: 0, amount: 0, unit: "", warehouseId: "", batchNo: "", expiryDate: "", remarks: "" }],
    totalQuantity: 0,
    totalValue: 0,
    sourceWarehouse: "",
    destinationWarehouse: "",
    referenceNo: "",
    referenceType: "",
    notes: "",
    status: "Draft"
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedEntries = JSON.parse(localStorage.getItem("stock_entries")) || [];
    setEntries(savedEntries);
    
    const savedItems = JSON.parse(localStorage.getItem("items")) || [];
    setItems(savedItems);
    
    const savedWarehouses = JSON.parse(localStorage.getItem("warehouses")) || [];
    setWarehouses(savedWarehouses);
  };

  useEffect(() => {
    localStorage.setItem("stock_entries", JSON.stringify(entries));
  }, [entries]);

  const calculateTotals = (itemsList) => {
    const totalQuantity = itemsList.reduce((sum, item) => sum + (parseFloat(item.quantity) || 0), 0);
    const totalValue = itemsList.reduce((sum, item) => sum + ((parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0)), 0);
    return { totalQuantity, totalValue };
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...form.items];
    updatedItems[index][field] = value;
    
    if (field === 'itemId') {
      const selectedItem = items.find(i => i.id == value);
      if (selectedItem) {
        updatedItems[index].itemName = selectedItem.name;
        updatedItems[index].sku = selectedItem.sku;
        updatedItems[index].unit = selectedItem.unit || "Nos";
        updatedItems[index].rate = selectedItem.cost || selectedItem.price || 0;
      }
    }
    
    if (field === 'quantity' || field === 'rate') {
      updatedItems[index].amount = (parseFloat(updatedItems[index].quantity) || 0) * (parseFloat(updatedItems[index].rate) || 0);
    }
    
    const { totalQuantity, totalValue } = calculateTotals(updatedItems);
    setForm({ ...form, items: updatedItems, totalQuantity, totalValue });
  };

  const addItemRow = () => {
    setForm({
      ...form,
      items: [...form.items, { itemId: "", itemName: "", sku: "", quantity: 1, rate: 0, amount: 0, unit: "", warehouseId: "", batchNo: "", expiryDate: "", remarks: "" }]
    });
  };

  const removeItemRow = (index) => {
    if (form.items.length > 1) {
      const updatedItems = form.items.filter((_, i) => i !== index);
      const { totalQuantity, totalValue } = calculateTotals(updatedItems);
      setForm({ ...form, items: updatedItems, totalQuantity, totalValue });
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (form.items.length === 0) {
      alert("Please add at least one item");
      return;
    }
    
    let hasError = false;
    for (const item of form.items) {
      if (!item.itemId) {
        alert("Please select an item for all rows");
        hasError = true;
        break;
      }
      if (!item.quantity || item.quantity <= 0) {
        alert("Please enter valid quantity for all items");
        hasError = true;
        break;
      }
    }
    
    if (hasError) return;
    
    if (form.type === "Transfer") {
      if (!form.sourceWarehouse) {
        alert("Please select source warehouse for transfer");
        return;
      }
      if (!form.destinationWarehouse) {
        alert("Please select destination warehouse for transfer");
        return;
      }
      if (form.sourceWarehouse === form.destinationWarehouse) {
        alert("Source and destination warehouses cannot be the same");
        return;
      }
    }
    
    const { totalQuantity, totalValue } = calculateTotals(form.items);
    
    const entryData = {
      ...form,
      id: editId || `SE${Date.now()}`,
      totalQuantity,
      totalValue,
      createdAt: new Date().toISOString(),
      createdBy: localStorage.getItem("user") || "System"
    };
    
    // Update stock based on entry type
    const updatedItems = [...items];
    
    for (const item of form.items) {
      const itemIndex = updatedItems.findIndex(i => i.id == item.itemId);
      if (itemIndex !== -1) {
        const currentStock = parseFloat(updatedItems[itemIndex].openingStock) || 0;
        
        if (form.type === "Inward") {
          updatedItems[itemIndex].openingStock = currentStock + parseFloat(item.quantity);
        } else if (form.type === "Outward") {
          if (currentStock < parseFloat(item.quantity)) {
            alert(`Insufficient stock for ${updatedItems[itemIndex].name}. Available: ${currentStock}, Requested: ${item.quantity}`);
            return;
          }
          updatedItems[itemIndex].openingStock = currentStock - parseFloat(item.quantity);
        }
      }
    }
    
    if (form.type !== "Transfer") {
      localStorage.setItem("items", JSON.stringify(updatedItems));
      setItems(updatedItems);
    }
    
    if (editId) {
      const updated = entries.map(e => e.id === editId ? entryData : e);
      setEntries(updated);
      setEditId(null);
    } else {
      setEntries([entryData, ...entries]);
    }
    
    resetForm();
    setShowForm(false);
    alert("Stock entry saved successfully!");
  };
  
  const resetForm = () => {
    setForm({
      entryNo: `SE-${Date.now().toString().slice(-8)}`,
      entryDate: new Date().toISOString().split('T')[0],
      type: "Inward",
      items: [{ itemId: "", itemName: "", sku: "", quantity: 1, rate: 0, amount: 0, unit: "", warehouseId: "", batchNo: "", expiryDate: "", remarks: "" }],
      totalQuantity: 0,
      totalValue: 0,
      sourceWarehouse: "",
      destinationWarehouse: "",
      referenceNo: "",
      referenceType: "",
      notes: "",
      status: "Draft"
    });
  };
  
  const handleEdit = (entry) => {
    setForm(entry);
    setEditId(entry.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleDelete = (id, entryNo) => {
    if (window.confirm(`Delete stock entry "${entryNo}"? This action cannot be undone.`)) {
      setEntries(entries.filter(e => e.id !== id));
    }
  };
  
  const filteredEntries = entries.filter(e => {
    const matchesSearch = e.entryNo?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !typeFilter || e.type === typeFilter;
    const matchesDate = (!startDate || new Date(e.entryDate) >= new Date(startDate)) &&
                        (!endDate || new Date(e.entryDate) <= new Date(endDate));
    return matchesSearch && matchesType && matchesDate;
  });
  
  const totalEntries = entries.length;
  const totalInward = entries.filter(e => e.type === "Inward").reduce((sum, e) => sum + e.totalQuantity, 0);
  const totalOutward = entries.filter(e => e.type === "Outward").reduce((sum, e) => sum + e.totalQuantity, 0);
  
  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-arrow-right-arrow-left"></i> Stock Entry
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Manage stock inward, outward, and transfers</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Stock Entry'}
        </button>
      </div>
      
      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-clipboard-list" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Entries</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalEntries}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-arrow-down" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Inward</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalInward} Units</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#ef444420', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-arrow-up" style={{ fontSize: '24px', color: '#ef4444' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Outward</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalOutward} Units</div>
          </div>
        </div>
      </div>
      
      {/* Stock Entry Form */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>
            <i className="fas fa-arrow-right-arrow-left"></i> {editId ? 'Edit Stock Entry' : 'New Stock Entry'}
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Entry No.</label>
              <input type="text" name="entryNo" value={form.entryNo} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} readOnly />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Entry Date</label>
              <input type="date" name="entryDate" value={form.entryDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Entry Type</label>
              <select name="type" value={form.type} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                <option value="Inward">Inward (Purchase / Receive)</option>
                <option value="Outward">Outward (Sale / Issue)</option>
                <option value="Transfer">Transfer (Move between warehouses)</option>
              </select>
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Reference No.</label>
              <input type="text" name="referenceNo" value={form.referenceNo} onChange={handleChange} placeholder="PO No., Invoice No." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
          </div>
          
          {form.type === "Transfer" && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
              <div>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Source Warehouse</label>
                <select name="sourceWarehouse" value={form.sourceWarehouse} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                  <option value="">Select Source</option>
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Destination Warehouse</label>
                <select name="destinationWarehouse" value={form.destinationWarehouse} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                  <option value="">Select Destination</option>
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
            </div>
          )}
          
          <h4 style={{ marginBottom: '16px' }}>Stock Items</h4>
          <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Item</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Quantity</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Rate (₹)</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Amount (₹)</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Batch No.</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Expiry Date</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}></th>
                </tr>
              </thead>
              <tbody>
                {form.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '8px' }}>
                      <select 
                        value={item.itemId} 
                        onChange={(e) => handleItemChange(idx, 'itemId', e.target.value)} 
                        style={{ width: '200px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                      >
                        <option value="">Select Item</option>
                        {items.map(i => <option key={i.id} value={i.id}>{i.name} ({i.sku}) - Stock: {i.openingStock || 0}</option>)}
                      </select>
                      {item.sku && <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>SKU: {item.sku}</div>}
                    </td>
                    <td style={{ padding: '8px' }}>
                      <input 
                        type="number" 
                        value={item.quantity} 
                        onChange={(e) => handleItemChange(idx, 'quantity', parseFloat(e.target.value))} 
                        style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} 
                      />
                      <span style={{ fontSize: '10px', marginLeft: '4px' }}>{item.unit}</span>
                    </td>
                    <td style={{ padding: '8px' }}>
                      <input 
                        type="number" 
                        value={item.rate} 
                        onChange={(e) => handleItemChange(idx, 'rate', parseFloat(e.target.value))} 
                        style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} 
                      />
                    </td>
                    <td style={{ padding: '8px', textAlign: 'right' }}>₹{item.amount?.toLocaleString() || 0}</td>
                    <td style={{ padding: '8px' }}>
                      <input type="text" value={item.batchNo || ''} onChange={(e) => handleItemChange(idx, 'batchNo', e.target.value)} placeholder="Batch No." style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                    </td>
                    <td style={{ padding: '8px' }}>
                      <input type="date" value={item.expiryDate || ''} onChange={(e) => handleItemChange(idx, 'expiryDate', e.target.value)} style={{ width: '120px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                    </td>
                    <td style={{ padding: '8px', textAlign: 'center' }}>
                      {form.items.length > 1 && (
                        <button onClick={() => removeItemRow(idx)} style={{ background: '#fee2e2', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}>
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '8px', fontWeight: '600' }}>TOTAL</td>
                  <td style={{ padding: '8px', fontWeight: '600' }}>{form.totalQuantity} Units</td>
                  <td></td>
                  <td style={{ padding: '8px', textAlign: 'right', fontWeight: '600' }}>₹{form.totalValue.toLocaleString()}</td>
                  <td colSpan="3"></td>
                </tr>
              </tfoot>
            </table>
            <button onClick={addItemRow} style={{ marginTop: '12px', background: '#667eea', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>
              <i className="fas fa-plus"></i> Add Item
            </button>
          </div>
          
          <div style={{ marginTop: '16px' }}>
            <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Notes</label>
            <textarea name="notes" rows="2" value={form.notes} onChange={handleChange} placeholder="Additional notes..." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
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
          <input type="text" placeholder="Search by entry no..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }}>
          <option value="">All Types</option>
          <option>Inward</option><option>Outward</option><option>Transfer</option>
        </select>
        <input type="date" placeholder="From Date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <input type="date" placeholder="To Date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <button onClick={() => { setSearchTerm(""); setTypeFilter(""); setStartDate(""); setEndDate(""); }} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}>
          <i className="fas fa-undo-alt"></i> Reset
        </button>
      </div>
      
      {/* Stock Entries Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left' }}>Entry No.</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Date</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Type</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Quantity</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Value</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Reference</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEntries.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                  <i className="fas fa-boxes" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                  No stock entries found
                </td>
              </tr>
            ) : (
              filteredEntries.map(entry => (
                <tr key={entry.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px' }}><strong>{entry.entryNo}</strong></td>
                  <td style={{ padding: '16px' }}>{new Date(entry.entryDate).toLocaleDateString()}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ padding: '4px 12px', borderRadius: '40px', fontSize: '11px', fontWeight: '600', background: entry.type === 'Inward' ? '#dcfce7' : entry.type === 'Outward' ? '#fee2e2' : '#fef3c7', color: entry.type === 'Inward' ? '#15803d' : entry.type === 'Outward' ? '#991b1b' : '#d97706' }}>
                      {entry.type}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>{entry.totalQuantity} Units</td>
                  <td style={{ padding: '16px', textAlign: 'right', fontWeight: '500' }}>₹{entry.totalValue?.toLocaleString()}</td>
                  <td style={{ padding: '16px' }}>{entry.referenceNo || '-'}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span style={{ padding: '4px 12px', borderRadius: '40px', fontSize: '11px', background: '#fef3c7', color: '#d97706' }}>{entry.status || 'Draft'}</span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <button onClick={() => handleEdit(entry)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Edit</button>
                    <button onClick={() => handleDelete(entry.id, entry.entryNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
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