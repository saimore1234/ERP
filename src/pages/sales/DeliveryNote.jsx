/* src/pages/sales/DeliveryNote.jsx */
import { useState, useEffect } from "react";

export default function DeliveryNote() {
  const [deliveryNotes, setDeliveryNotes] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    deliveryNo: `DN-${Date.now().toString().slice(-8)}`,
    salesOrderId: "",
    customerId: "",
    customerName: "",
    orderNo: "",
    deliveryDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [],
    shippingAddress: "",
    shippingMethod: "Standard",
    trackingNo: "",
    notes: "",
    status: "Draft",
    deliveredBy: "",
    receivedBy: ""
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
    const savedDeliveryNotes = JSON.parse(localStorage.getItem("delivery_notes")) || [];
    setDeliveryNotes(savedDeliveryNotes);
    
    const savedSalesOrders = JSON.parse(localStorage.getItem("sales_orders")) || [];
    setSalesOrders(savedSalesOrders);
    
    const savedCustomers = JSON.parse(localStorage.getItem("customers")) || [];
    setCustomers(savedCustomers);
    
    const savedItems = JSON.parse(localStorage.getItem("items")) || [];
    setItems(savedItems);
  };

  useEffect(() => {
    localStorage.setItem("delivery_notes", JSON.stringify(deliveryNotes));
  }, [deliveryNotes]);

  const loadFromSalesOrder = (orderId) => {
    const order = salesOrders.find(o => o.id == orderId);
    if (order) {
      const customer = customers.find(c => c.id == order.customerId);
      
      // Calculate delivered quantities from existing delivery notes
      const existingDeliveries = deliveryNotes.filter(dn => dn.salesOrderId == orderId);
      const deliveredItems = {};
      existingDeliveries.forEach(dn => {
        dn.items.forEach(item => {
          deliveredItems[item.itemId] = (deliveredItems[item.itemId] || 0) + (item.deliveredQuantity || item.quantity || 0);
        });
      });
      
      const remainingItems = order.items.map(item => ({
        itemId: item.itemId,
        itemName: item.itemName,
        orderedQuantity: item.quantity,
        deliveredQuantity: deliveredItems[item.itemId] || 0,
        pendingQuantity: item.quantity - (deliveredItems[item.itemId] || 0),
        quantity: 0,
        unit: item.unit
      })).filter(item => item.pendingQuantity > 0);
      
      setForm({
        ...form,
        salesOrderId: order.id,
        customerId: order.customerId,
        customerName: customer?.name || order.customerName,
        orderNo: order.orderNo,
        shippingAddress: order.shippingAddress || customer?.address || "",
        items: remainingItems.map(item => ({ ...item, quantity: 0 }))
      });
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleItemQuantityChange = (index, quantity) => {
    const updatedItems = [...form.items];
    const item = updatedItems[index];
    const maxQuantity = item.pendingQuantity;
    
    if (quantity > maxQuantity) {
      alert(`Cannot deliver more than ${maxQuantity} ${item.unit} (Pending quantity)`);
      quantity = maxQuantity;
    }
    if (quantity < 0) quantity = 0;
    
    updatedItems[index].quantity = quantity;
    setForm({ ...form, items: updatedItems });
  };

  const handleSubmit = () => {
    if (!form.salesOrderId || form.items.length === 0) {
      alert("Please select a sales order");
      return;
    }
    
    const totalItems = form.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    if (totalItems === 0) {
      alert("Please add at least one item to deliver");
      return;
    }
    
    const deliveryData = {
      ...form,
      id: editId || `DN${Date.now()}`,
      items: form.items.filter(item => item.quantity > 0),
      createdAt: new Date().toISOString(),
      createdBy: localStorage.getItem("user") || "System"
    };
    
    if (editId) {
      const updated = deliveryNotes.map(dn => dn.id === editId ? deliveryData : dn);
      setDeliveryNotes(updated);
      setEditId(null);
    } else {
      setDeliveryNotes([deliveryData, ...deliveryNotes]);
      
      // Update sales order with delivered quantities
      const updatedOrders = salesOrders.map(order => {
        if (order.id == form.salesOrderId) {
          const updatedItems = order.items.map(orderItem => {
            const deliveredItem = form.items.find(di => di.itemId === orderItem.itemId);
            if (deliveredItem && deliveredItem.quantity > 0) {
              const newDelivered = (orderItem.delivered || 0) + deliveredItem.quantity;
              const newStatus = newDelivered >= orderItem.quantity ? "Delivered" : "Partial";
              return { ...orderItem, delivered: newDelivered, status: newStatus };
            }
            return orderItem;
          });
          
          const allDelivered = updatedItems.every(item => (item.delivered || 0) >= item.quantity);
          return { ...order, items: updatedItems, status: allDelivered ? "Delivered" : "Partial" };
        }
        return order;
      });
      setSalesOrders(updatedOrders);
      localStorage.setItem("sales_orders", JSON.stringify(updatedOrders));
    }
    
    resetForm();
    setShowForm(false);
    alert("Delivery note created successfully!");
  };
  
  const resetForm = () => {
    setForm({
      deliveryNo: `DN-${Date.now().toString().slice(-8)}`,
      salesOrderId: "",
      customerId: "",
      customerName: "",
      orderNo: "",
      deliveryDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [],
      shippingAddress: "",
      shippingMethod: "Standard",
      trackingNo: "",
      notes: "",
      status: "Draft",
      deliveredBy: "",
      receivedBy: ""
    });
  };
  
  const handleEdit = (deliveryNote) => {
    setForm(deliveryNote);
    setEditId(deliveryNote.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleDelete = (id, deliveryNo) => {
    if (window.confirm(`Delete delivery note "${deliveryNo}"? This action cannot be undone.`)) {
      setDeliveryNotes(deliveryNotes.filter(dn => dn.id !== id));
    }
  };
  
  const updateStatus = (id, newStatus) => {
    setDeliveryNotes(deliveryNotes.map(dn => dn.id === id ? { ...dn, status: newStatus } : dn));
  };
  
  const generateDeliveryChallan = (delivery) => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Delivery Challan - ${delivery.deliveryNo}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; margin: 0; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px; }
          .title { font-size: 24px; font-weight: bold; margin: 0; }
          .subtitle { font-size: 12px; margin: 5px 0; }
          .details { display: flex; justify-content: space-between; margin-bottom: 20px; }
          .details-box { width: 48%; }
          .details-box p { margin: 5px 0; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #000; padding: 8px; text-align: left; font-size: 12px; }
          th { background: #f0f0f0; }
          .footer { text-align: center; margin-top: 30px; border-top: 1px solid #000; padding-top: 15px; font-size: 11px; }
          .signature { display: flex; justify-content: space-between; margin-top: 30px; }
          .sign-line { width: 200px; text-align: center; }
          @media print {
            body { margin: 0; padding: 20px; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">DELIVERY CHALLAN</h1>
          <p class="subtitle">AI ERP SYSTEM<br>123 Business Street, City - 400001<br>GST: 22AAAAA0000A1Z</p>
        </div>
        
        <div class="details">
          <div class="details-box">
            <strong>Delivery Note No:</strong> ${delivery.deliveryNo}<br>
            <strong>Date:</strong> ${new Date(delivery.deliveryDate).toLocaleDateString()}<br>
            <strong>Sales Order No:</strong> ${delivery.orderNo}<br>
            <strong>Customer:</strong> ${delivery.customerName}
          </div>
          <div class="details-box">
            <strong>Shipping Address:</strong><br>
            ${delivery.shippingAddress || 'Same as billing address'}<br>
            <strong>Shipping Method:</strong> ${delivery.shippingMethod}<br>
            ${delivery.trackingNo ? `<strong>Tracking No:</strong> ${delivery.trackingNo}<br>` : ''}
          </div>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>#</th><th>Item Description</th><th>Ordered Qty</th><th>Delivered Qty</th><th>Unit</th><th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${delivery.items.map((item, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${item.itemName}</td>
                <td>${item.orderedQuantity}</td>
                <td>${item.quantity}</td>
                <td>${item.unit}</td>
                <td></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="signature">
          <div class="sign-line">_________________<br>Received By</div>
          <div class="sign-line">_________________<br>Delivered By</div>
          <div class="sign-line">_________________<br>Authorized Signatory</div>
        </div>
        
        <div class="footer">
          <p>This is a computer generated document. No signature required.</p>
          <p>Thank you for your business!</p>
        </div>
        
        <script>window.print(); setTimeout(() => window.close(), 1000);<\/script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };
  
  const filteredDeliveryNotes = deliveryNotes.filter(dn => {
    const matchesSearch = dn.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          dn.deliveryNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          dn.orderNo?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || dn.status === statusFilter;
    const matchesDate = (!startDate || new Date(dn.deliveryDate) >= new Date(startDate)) &&
                        (!endDate || new Date(dn.deliveryDate) <= new Date(endDate));
    return matchesSearch && matchesStatus && matchesDate;
  });
  
  const totalDeliveries = deliveryNotes.length;
  const pendingDeliveries = deliveryNotes.filter(dn => dn.status === "Draft" || dn.status === "Processing").length;
  const completedDeliveries = deliveryNotes.filter(dn => dn.status === "Delivered").length;
  
  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-truck"></i> Delivery Notes
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Create and manage delivery challans</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Delivery Note'}
        </button>
      </div>
      
      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-truck" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Deliveries</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalDeliveries}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-clock" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Pending Deliveries</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{pendingDeliveries}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Completed</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{completedDeliveries}</div>
          </div>
        </div>
      </div>
      
      {/* Delivery Form */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>
            <i className="fas fa-truck"></i> {editId ? 'Edit Delivery Note' : 'Create Delivery Note'}
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Select Sales Order *</label>
              <select 
                value={form.salesOrderId} 
                onChange={(e) => loadFromSalesOrder(e.target.value)} 
                style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}
                required
              >
                <option value="">Select Order</option>
                {salesOrders
                  .filter(order => order.status !== "Delivered")
                  .map(order => (
                    <option key={order.id} value={order.id}>
                      {order.orderNo} - {order.customerName}
                    </option>
                  ))}
              </select>
            </div>
            
            {form.salesOrderId && (
              <>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Customer</label>
                  <input type="text" value={form.customerName} readOnly style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Delivery Date</label>
                  <input type="date" name="deliveryDate" value={form.deliveryDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Shipping Method</label>
                  <select name="shippingMethod" value={form.shippingMethod} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                    <option>Standard</option>
                    <option>Express</option>
                    <option>Same Day</option>
                    <option>Pickup</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Tracking Number</label>
                  <input type="text" name="trackingNo" value={form.trackingNo} onChange={handleChange} placeholder="Courier tracking No." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                </div>
              </>
            )}
          </div>
          
          {form.salesOrderId && form.items.length > 0 && (
            <>
              <h4 style={{ marginBottom: '16px' }}>Items to Deliver</h4>
              <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '12px', textAlign: 'left' }}>Item</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Ordered</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Delivered</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Pending</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Deliver Now</th>
                    </tr>
                  </thead>
                  <tbody>
                    {form.items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px' }}>
                          {item.itemName}<br />
                          <small style={{ color: '#64748b' }}>SKU: {item.itemId}</small>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>{item.orderedQuantity} {item.unit}</td>
                        <td style={{ padding: '12px', textAlign: 'right', color: '#059669' }}>{item.deliveredQuantity} {item.unit}</td>
                        <td style={{ padding: '12px', textAlign: 'right', color: '#d97706' }}>{item.pendingQuantity} {item.unit}</td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          <input 
                            type="number" 
                            value={item.quantity} 
                            onChange={(e) => handleItemQuantityChange(idx, parseInt(e.target.value) || 0)}
                            style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center' }}
                            placeholder="Quantity"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Shipping Address</label>
                <textarea name="shippingAddress" rows="3" value={form.shippingAddress} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
              </div>
              
              <div style={{ marginTop: '16px' }}>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Notes</label>
                <textarea name="notes" rows="2" value={form.notes} onChange={handleChange} placeholder="Special instructions for delivery" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
              </div>
            </>
          )}
          
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} disabled={!form.salesOrderId} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer', opacity: !form.salesOrderId ? 0.5 : 1 }}>
              <i className="fas fa-save"></i> {editId ? 'Update Delivery Note' : 'Create Delivery Note'}
            </button>
            <button onClick={() => setShowForm(false)} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}
      
      {/* Filters */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
          <input type="text" placeholder="Search by customer, delivery no, order no..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        </div>
        <input type="date" placeholder="From Date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <input type="date" placeholder="To Date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }}>
          <option value="">All Status</option>
          <option>Draft</option><option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option>
        </select>
        <button onClick={() => { setSearchTerm(""); setStartDate(""); setEndDate(""); setStatusFilter(""); }} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}>
          <i className="fas fa-undo-alt"></i> Reset
        </button>
      </div>
      
      {/* Delivery Notes Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left' }}>Delivery No.</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Date</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Customer</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Order No.</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Items</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDeliveryNotes.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                  <i className="fas fa-truck" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                  No delivery notes found
                </td>
              </tr>
            ) : (
              filteredDeliveryNotes.map(dn => (
                <tr key={dn.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px' }}><strong>{dn.deliveryNo}</strong></td>
                  <td style={{ padding: '16px' }}>{new Date(dn.deliveryDate).toLocaleDateString()}</td>
                  <td style={{ padding: '16px' }}>{dn.customerName}</td>
                  <td style={{ padding: '16px' }}>{dn.orderNo}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span style={{ background: '#e0e7ff', padding: '4px 8px', borderRadius: '20px', fontSize: '12px', color: '#4f46e5' }}>
                      {dn.items?.length || 0} items
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <select 
                      value={dn.status} 
                      onChange={(e) => updateStatus(dn.id, e.target.value)} 
                      style={{ 
                        padding: '4px 12px', 
                        borderRadius: '40px', 
                        border: 'none',
                        background: dn.status === 'Delivered' ? '#dcfce7' : 
                                  dn.status === 'Shipped' ? '#dbeafe' : 
                                  dn.status === 'Cancelled' ? '#fee2e2' : '#fef3c7',
                        color: dn.status === 'Delivered' ? '#15803d' : 
                               dn.status === 'Shipped' ? '#1e40af' : 
                               dn.status === 'Cancelled' ? '#991b1b' : '#d97706',
                        cursor: 'pointer'
                      }}
                    >
                      <option>Draft</option>
                      <option>Processing</option>
                      <option>Shipped</option>
                      <option>Delivered</option>
                      <option>Cancelled</option>
                    </select>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <button onClick={() => generateDeliveryChallan(dn)} style={{ marginRight: '8px', background: '#e0e7ff', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#4f46e5' }}>
                      <i className="fas fa-print"></i> Print
                    </button>
                    <button onClick={() => handleEdit(dn)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(dn.id, dn.deliveryNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }}>
                      Delete
                    </button>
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