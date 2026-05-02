/* src/pages/purchase/GoodsReceipt.jsx */
import { useState, useEffect } from "react";

export default function GoodsReceipt() {
  const [receipts, setReceipts] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    receiptNo: `GR-${Date.now().toString().slice(-8)}`,
    purchaseOrderId: "",
    supplierId: "",
    supplierName: "",
    receiptDate: new Date().toISOString().split('T')[0],
    receivedBy: "",
    items: [],
    totalQuantity: 0,
    totalValue: 0,
    referenceNo: "",
    notes: "",
    status: "Received"
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedReceipts = JSON.parse(localStorage.getItem("goods_receipts")) || [];
    setReceipts(savedReceipts);
    
    const savedOrders = JSON.parse(localStorage.getItem("purchase_orders")) || [];
    setPurchaseOrders(savedOrders);
    
    const savedSuppliers = JSON.parse(localStorage.getItem("suppliers")) || [];
    setSuppliers(savedSuppliers);
    
    const savedItems = JSON.parse(localStorage.getItem("items")) || [];
    setItems(savedItems);
  };

  useEffect(() => {
    localStorage.setItem("goods_receipts", JSON.stringify(receipts));
  }, [receipts]);

  const calculateTotals = (itemsList) => {
    const totalQuantity = itemsList.reduce((sum, item) => sum + (parseFloat(item.receivedQty) || 0), 0);
    const totalValue = itemsList.reduce((sum, item) => sum + ((parseFloat(item.receivedQty) || 0) * (parseFloat(item.rate) || 0)), 0);
    return { totalQuantity, totalValue };
  };

  const loadFromPurchaseOrder = (orderId) => {
    const order = purchaseOrders.find(o => o.id == orderId);
    if (order) {
      const supplier = suppliers.find(s => s.id == order.supplierId);
      
      // Get previously received quantities
      const existingReceipts = receipts.filter(r => r.purchaseOrderId == orderId);
      
      const receiptItems = order.items.map(orderItem => {
        const receivedSoFar = existingReceipts.reduce((sum, receipt) => {
          const receiptItem = receipt.items.find(i => i.itemId === orderItem.itemId);
          return sum + (receiptItem?.receivedQty || 0);
        }, 0);
        
        const pendingQuantity = (orderItem.quantity || 0) - receivedSoFar;
        
        return {
          itemId: orderItem.itemId,
          itemName: orderItem.itemName,
          sku: orderItem.sku || "",
          unit: orderItem.unit || "Nos",
          orderedQty: orderItem.quantity || 0,
          receivedSoFar: receivedSoFar,
          pendingQty: pendingQuantity,
          receivedQty: 0,
          acceptedQty: 0,
          rejectedQty: 0,
          rate: orderItem.rate || 0,
          amount: 0,
          batchNo: "",
          expiryDate: "",
          remarks: ""
        };
      }).filter(item => item.pendingQty > 0);
      
      setForm({
        ...form,
        purchaseOrderId: order.id,
        supplierId: order.supplierId,
        supplierName: supplier?.name || order.supplierName,
        items: receiptItems,
        referenceNo: order.orderNo
      });
      
      const { totalQuantity, totalValue } = calculateTotals(receiptItems);
      setForm(prev => ({ ...prev, totalQuantity, totalValue }));
    }
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...form.items];
    const numericFields = ['receivedQty', 'acceptedQty', 'rejectedQty', 'rate'];
    const newValue = numericFields.includes(field) ? (parseFloat(value) || 0) : value;
    updatedItems[index][field] = newValue;
    
    if (field === 'receivedQty' || field === 'rate') {
      updatedItems[index].amount = (updatedItems[index].receivedQty || 0) * (updatedItems[index].rate || 0);
      
      // Check if received quantity exceeds pending quantity
      if (field === 'receivedQty' && updatedItems[index].receivedQty > updatedItems[index].pendingQty) {
        alert(`Received quantity cannot exceed pending quantity (${updatedItems[index].pendingQty} ${updatedItems[index].unit})`);
        updatedItems[index].receivedQty = updatedItems[index].pendingQty;
        updatedItems[index].amount = updatedItems[index].receivedQty * updatedItems[index].rate;
      }
    }
    
    const { totalQuantity, totalValue } = calculateTotals(updatedItems);
    setForm({ ...form, items: updatedItems, totalQuantity, totalValue });
  };

  const handleBulkReceive = () => {
    const updatedItems = form.items.map(item => ({
      ...item,
      receivedQty: item.pendingQty,
      amount: item.pendingQty * item.rate
    }));
    const { totalQuantity, totalValue } = calculateTotals(updatedItems);
    setForm({ ...form, items: updatedItems, totalQuantity, totalValue });
  };

  const addItemRow = () => {
    setForm({
      ...form,
      items: [...form.items, { 
        itemId: "", itemName: "", sku: "", unit: "Nos", 
        orderedQty: 0, receivedSoFar: 0, pendingQty: 0,
        receivedQty: 0, acceptedQty: 0, rejectedQty: 0, 
        rate: 0, amount: 0, batchNo: "", expiryDate: "", remarks: "" 
      }]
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
    if (!form.purchaseOrderId || form.items.length === 0) {
      alert("Please load from a purchase order");
      return;
    }
    
    const hasReceivedItems = form.items.some(item => (item.receivedQty || 0) > 0);
    if (!hasReceivedItems) {
      alert("Please enter received quantities for at least one item");
      return;
    }
    
    const receiptData = {
      ...form,
      id: editId || `GR${Date.now()}`,
      items: form.items.filter(item => (item.receivedQty || 0) > 0),
      createdAt: new Date().toISOString(),
      createdBy: localStorage.getItem("user") || "System"
    };
    
    // Update purchase order with delivered quantities
    const updatedOrders = purchaseOrders.map(order => {
      if (order.id == form.purchaseOrderId) {
        const updatedItems = order.items.map(orderItem => {
          const receivedItem = receiptData.items.find(ri => ri.itemId === orderItem.itemId);
          if (receivedItem && receivedItem.receivedQty > 0) {
            const newDelivered = (orderItem.delivered || 0) + receivedItem.receivedQty;
            const newStatus = newDelivered >= orderItem.quantity ? "Delivered" : "Partial";
            return { ...orderItem, delivered: newDelivered, status: newStatus };
          }
          return orderItem;
        });
        
        const allDelivered = updatedItems.every(item => (item.delivered || 0) >= (item.quantity || 0));
        return { ...order, items: updatedItems, status: allDelivered ? "Delivered" : "Partial" };
      }
      return order;
    });
    setPurchaseOrders(updatedOrders);
    localStorage.setItem("purchase_orders", JSON.stringify(updatedOrders));
    
    // Update item stock
    const updatedItems = [...items];
    for (const item of receiptData.items) {
      const itemIndex = updatedItems.findIndex(i => i.id == item.itemId);
      if (itemIndex !== -1) {
        const currentStock = parseFloat(updatedItems[itemIndex].openingStock) || 0;
        updatedItems[itemIndex].openingStock = currentStock + (parseFloat(item.receivedQty) || 0);
      }
    }
    localStorage.setItem("items", JSON.stringify(updatedItems));
    setItems(updatedItems);
    
    if (editId) {
      const updated = receipts.map(r => r.id === editId ? receiptData : r);
      setReceipts(updated);
      setEditId(null);
    } else {
      setReceipts([receiptData, ...receipts]);
    }
    
    resetForm();
    setShowForm(false);
    alert("Goods receipt saved successfully!");
  };
  
  const resetForm = () => {
    setForm({
      receiptNo: `GR-${Date.now().toString().slice(-8)}`,
      purchaseOrderId: "",
      supplierId: "",
      supplierName: "",
      receiptDate: new Date().toISOString().split('T')[0],
      receivedBy: "",
      items: [],
      totalQuantity: 0,
      totalValue: 0,
      referenceNo: "",
      notes: "",
      status: "Received"
    });
  };
  
  const handleEdit = (receipt) => {
    setForm(receipt);
    setEditId(receipt.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleDelete = (id, receiptNo) => {
    if (window.confirm(`Delete goods receipt "${receiptNo}"? This action cannot be undone.`)) {
      setReceipts(receipts.filter(r => r.id !== id));
    }
  };
  
  const printReceipt = (receipt) => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Goods Receipt - ${receipt.receiptNo}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px; }
          .title { font-size: 24px; font-weight: bold; margin: 0; }
          .details { display: flex; justify-content: space-between; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #000; padding: 8px; text-align: left; font-size: 12px; }
          th { background: #f0f0f0; }
          .footer { text-align: center; margin-top: 30px; border-top: 1px solid #000; padding-top: 15px; font-size: 11px; }
          .signature { display: flex; justify-content: space-between; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">GOODS RECEIPT NOTE</h1>
          <p>AI ERP SYSTEM<br>123 Business Street, City</p>
        </div>
        <div class="details">
          <div><strong>Receipt No:</strong> ${receipt.receiptNo}<br><strong>Date:</strong> ${new Date(receipt.receiptDate).toLocaleDateString()}<br><strong>PO No:</strong> ${receipt.referenceNo || '-'}</div>
          <div><strong>Supplier:</strong> ${receipt.supplierName}<br><strong>Received By:</strong> ${receipt.receivedBy || 'System'}</div>
        </div>
        <table><thead><tr><th>#</th><th>Item</th><th>Ordered</th><th>Received</th><th>Unit</th><th>Rate</th><th>Amount</th></tr></thead>
        <tbody>${receipt.items.map((item, idx) => `<tr><td>${idx + 1}</td><td>${item.itemName}</td><td>${item.orderedQty}</td><td>${item.receivedQty}</td><td>${item.unit}</td><td>₹${item.rate}</td><td>₹${item.amount}</td></tr>`).join('')}</tbody>
        </table>
        <div class="signature"><div>_________________<br>Received By</div><div>_________________<br>Store Keeper</div><div>_________________<br>Authorized Signatory</div></div>
        <div class="footer"><p>This is a computer generated document</p></div>
        <script>window.print(); setTimeout(() => window.close(), 1000);<\/script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };
  
  const filteredReceipts = receipts.filter(r => {
    const matchesSearch = r.supplierName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          r.receiptNo?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || r.status === statusFilter;
    const matchesDate = (!startDate || new Date(r.receiptDate) >= new Date(startDate)) &&
                        (!endDate || new Date(r.receiptDate) <= new Date(endDate));
    return matchesSearch && matchesStatus && matchesDate;
  });
  
  const totalReceipts = receipts.length;
  const totalItemsReceived = receipts.reduce((sum, r) => sum + (r.totalQuantity || 0), 0);
  const totalValueReceived = receipts.reduce((sum, r) => sum + (r.totalValue || 0), 0);
  
  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-boxes"></i> Goods Receipt Note
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Record received goods from purchase orders</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Receipt'}
        </button>
      </div>
      
      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-clipboard-list" style={{ fontSize: '24px', color: '#667eea' }}></i></div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Receipts</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{totalReceipts}</div></div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-box" style={{ fontSize: '24px', color: '#10b981' }}></i></div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Items Received</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{totalItemsReceived} Units</div></div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-rupee-sign" style={{ fontSize: '24px', color: '#f59e0b' }}></i></div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Value</div><div style={{ fontSize: '28px', fontWeight: '700' }}>₹{totalValueReceived.toLocaleString()}</div></div>
        </div>
      </div>
      
      {/* Goods Receipt Form */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>
            <i className="fas fa-dolly"></i> {editId ? 'Edit Goods Receipt' : 'New Goods Receipt'}
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Receipt No.</label>
              <input type="text" name="receiptNo" value={form.receiptNo} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} readOnly />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Copy from Purchase Order *</label>
              <select value={form.purchaseOrderId} onChange={(e) => loadFromPurchaseOrder(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                <option value="">Select Purchase Order</option>
                {purchaseOrders
                  .filter(order => order.status !== "Delivered")
                  .map(order => {
                    const totalOrdered = order.items.reduce((sum, i) => sum + (i.quantity || 0), 0);
                    const totalReceived = receipts
                      .filter(r => r.purchaseOrderId === order.id)
                      .reduce((sum, r) => sum + (r.totalQuantity || 0), 0);
                    const pending = totalOrdered - totalReceived;
                    return (
                      <option key={order.id} value={order.id}>
                        {order.orderNo} - {order.supplierName} (Pending: {pending})
                      </option>
                    );
                  })}
              </select>
            </div>
            {form.supplierName && (
              <>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Supplier</label>
                  <input type="text" value={form.supplierName} readOnly style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Receipt Date</label>
                  <input type="date" name="receiptDate" value={form.receiptDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Received By</label>
                  <input type="text" name="receivedBy" value={form.receivedBy} onChange={handleChange} placeholder="Name of receiver" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                </div>
              </>
            )}
          </div>
          
          {form.items.length > 0 && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h4 style={{ margin: 0 }}>Receipt Items</h4>
                <button type="button" onClick={handleBulkReceive} style={{ background: '#10b981', border: 'none', padding: '6px 12px', borderRadius: '6px', color: 'white', cursor: 'pointer', fontSize: '12px' }}>
                  <i className="fas fa-check-double"></i> Receive All
                </button>
              </div>
              <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '10px', textAlign: 'left' }}>Item</th>
                      <th style={{ padding: '10px', textAlign: 'center' }}>Ordered</th>
                      <th style={{ padding: '10px', textAlign: 'center' }}>Received So Far</th>
                      <th style={{ padding: '10px', textAlign: 'center' }}>Pending</th>
                      <th style={{ padding: '10px', textAlign: 'center' }}>Received Now *</th>
                      <th style={{ padding: '10px', textAlign: 'right' }}>Rate</th>
                      <th style={{ padding: '10px', textAlign: 'right' }}>Amount</th>
                      <th style={{ padding: '10px', textAlign: 'left' }}>Batch No.</th>
                      <th style={{ padding: '10px', textAlign: 'center' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {form.items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px' }}>
                          <strong>{item.itemName}</strong><br />
                          <span style={{ fontSize: '11px', color: '#64748b' }}>{item.sku} | {item.unit}</span>
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>{item.orderedQty} {item.unit}</td>
                        <td style={{ padding: '8px', textAlign: 'center', color: '#f59e0b' }}>{item.receivedSoFar} {item.unit}</td>
                        <td style={{ padding: '8px', textAlign: 'center', fontWeight: 'bold' }}>{item.pendingQty} {item.unit}</td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <input 
                            type="number" 
                            value={item.receivedQty} 
                            onChange={(e) => handleItemChange(idx, 'receivedQty', e.target.value)} 
                            style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center' }}
                            placeholder="Qty"
                          />
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          <input type="number" value={item.rate} onChange={(e) => handleItemChange(idx, 'rate', e.target.value)} style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'right' }} />
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>₹{item.amount?.toLocaleString() || 0}</td>
                        <td style={{ padding: '8px' }}>
                          <input type="text" value={item.batchNo || ''} onChange={(e) => handleItemChange(idx, 'batchNo', e.target.value)} placeholder="Batch No." style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <button onClick={() => removeItemRow(idx)} style={{ background: '#fee2e2', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}>
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                                  <tfoot>
                      <tr style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                        <td colSpan="3" style={{ padding: '8px', fontWeight: '600' }}>Total</td>
                        <td style={{ padding: '8px', textAlign: 'center', fontWeight: '600' }}>{form.totalQuantity} Units</td>
                        <td colSpan="2"></td>
                        <td style={{ padding: '8px', textAlign: 'right', fontWeight: '600' }}>₹{form.totalValue.toLocaleString()}</td>
                        <td colSpan="2"></td>
                      </tr>
                    </tfoot>
                  </table>
              </div>
              
              <div style={{ marginTop: '16px' }}>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Notes</label>
                <textarea name="notes" rows="2" value={form.notes} onChange={handleChange} placeholder="Additional notes..." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
              </div>
            </>
          )}
          
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} disabled={!form.purchaseOrderId} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: form.purchaseOrderId ? 'pointer' : 'not-allowed', opacity: form.purchaseOrderId ? 1 : 0.5 }}>
              <i className="fas fa-save"></i> {editId ? 'Update Receipt' : 'Save Receipt'}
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
          <input type="text" placeholder="Search by receipt no, supplier..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }}>
          <option value="">All Status</option>
          <option>Received</option><option>Partial</option><option>Inspected</option>
        </select>
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <button onClick={() => { setSearchTerm(""); setStatusFilter(""); setStartDate(""); setEndDate(""); }} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}>
          <i className="fas fa-undo-alt"></i> Reset
        </button>
      </div>
      
      {/* Goods Receipts Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left' }}>Receipt No.</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Date</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Supplier</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Items</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Total Qty</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Total Value</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReceipts.length === 0 ? (
              <tr><td colSpan="8" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}><i className="fas fa-boxes" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>No goods receipts found</td></tr>
            ) : (
              filteredReceipts.map(receipt => (
                <tr key={receipt.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px' }}><strong>{receipt.receiptNo}</strong></td>
                  <td style={{ padding: '16px' }}>{new Date(receipt.receiptDate).toLocaleDateString()}</td>
                  <td style={{ padding: '16px' }}>{receipt.supplierName}</td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>{receipt.items?.length || 0} items</td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>{receipt.totalQuantity} Units</td>
                  <td style={{ padding: '16px', textAlign: 'right', fontWeight: '500' }}>₹{receipt.totalValue?.toLocaleString()}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span style={{ padding: '4px 12px', borderRadius: '40px', fontSize: '11px', background: '#dcfce7', color: '#15803d' }}>{receipt.status || 'Received'}</span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <button onClick={() => printReceipt(receipt)} style={{ marginRight: '8px', background: '#e0e7ff', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#4f46e5' }}><i className="fas fa-print"></i></button>
                    <button onClick={() => handleEdit(receipt)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }}><i className="fas fa-edit"></i></button>
                    <button onClick={() => handleDelete(receipt.id, receipt.receiptNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }}><i className="fas fa-trash"></i></button>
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