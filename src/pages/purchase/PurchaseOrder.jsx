/* src/pages/purchase/PurchaseOrder.jsx */
import { useState, useEffect } from "react";

export default function PurchaseOrder() {
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [items, setItems] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [form, setForm] = useState({
    orderNo: `PO-${Date.now().toString().slice(-6)}`,
    supplierId: "",
    supplierName: "",
    orderDate: new Date().toISOString().split('T')[0],
    expectedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    quotationRef: "",
    items: [{ itemId: "", itemName: "", quantity: 1, rate: 0, amount: 0, unit: "", received: 0 }],
    subtotal: 0,
    discount: 0,
    discountType: "percentage",
    tax: 0,
    taxType: "gst",
    total: 0,
    shippingAddress: "",
    billingAddress: "",
    notes: "",
    status: "Draft",
    paymentTerms: "",
    shippingMethod: ""
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("purchase_orders")) || [];
    setOrders(saved);
    const savedSuppliers = JSON.parse(localStorage.getItem("suppliers")) || [];
    setSuppliers(savedSuppliers);
    const savedItems = JSON.parse(localStorage.getItem("items")) || [];
    setItems(savedItems);
    const savedQuotations = JSON.parse(localStorage.getItem("purchase_quotations")) || [];
    setQuotations(savedQuotations);
  }, []);

  useEffect(() => {
    localStorage.setItem("purchase_orders", JSON.stringify(orders));
  }, [orders]);

  const calculateTotals = (items, discount, discountType, tax, taxType) => {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    let discountAmt = discountType === "percentage" ? (subtotal * discount) / 100 : discount;
    let afterDiscount = subtotal - discountAmt;
    let taxAmt = taxType === "percentage" ? (afterDiscount * tax) / 100 : tax;
    const total = afterDiscount + taxAmt;
    return { subtotal, discountAmt, taxAmt, total };
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...form.items];
    updatedItems[index][field] = value;
    if (field === 'itemId') {
      const selectedItem = items.find(i => i.id == value);
      if (selectedItem) {
        updatedItems[index].itemName = selectedItem.name;
        updatedItems[index].rate = selectedItem.price || 0;
        updatedItems[index].unit = selectedItem.unit || "Nos";
      }
    }
    if (field === 'quantity' || field === 'rate') {
      updatedItems[index].amount = updatedItems[index].quantity * updatedItems[index].rate;
    }
    setForm({ ...form, items: updatedItems });
    
    const { subtotal, total } = calculateTotals(
      updatedItems, form.discount, form.discountType, form.tax, form.taxType
    );
    setForm(prev => ({ ...prev, items: updatedItems, subtotal, total }));
  };

  const addItemRow = () => {
    setForm({
      ...form,
      items: [...form.items, { itemId: "", itemName: "", quantity: 1, rate: 0, amount: 0, unit: "", received: 0 }]
    });
  };

  const removeItemRow = (index) => {
    if (form.items.length > 1) {
      const updatedItems = form.items.filter((_, i) => i !== index);
      const { subtotal, total } = calculateTotals(
        updatedItems, form.discount, form.discountType, form.tax, form.taxType
      );
      setForm({ ...form, items: updatedItems, subtotal, total });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    if (name === 'discount' || name === 'discountType' || name === 'tax' || name === 'taxType') {
      const { subtotal, total } = calculateTotals(
        form.items, 
        name === 'discount' ? parseFloat(value) : form.discount,
        name === 'discountType' ? value : form.discountType,
        name === 'tax' ? parseFloat(value) : form.tax,
        name === 'taxType' ? value : form.taxType
      );
      setForm(prev => ({ ...prev, subtotal, total }));
    }
  };

  const handleSupplierChange = (supplierId) => {
    const supplier = suppliers.find(s => s.id == supplierId);
    setForm({
      ...form,
      supplierId,
      supplierName: supplier?.name || ""
    });
  };

  const loadFromQuotation = (quotationRef) => {
    const quotation = quotations.find(q => q.id == quotationRef);
    if (quotation) {
      setForm({
        ...form,
        supplierId: quotation.supplierId,
        supplierName: quotation.supplierName,
        items: quotation.items.map(i => ({ ...i, received: 0 })),
        subtotal: quotation.subtotal,
        total: quotation.total,
        notes: quotation.notes
      });
    }
  };

  const handleSubmit = () => {
    if (!form.supplierId || form.items.length === 0) {
      alert("Please select a supplier and add at least one item");
      return;
    }

    const { subtotal, discountAmt, taxAmt, total } = calculateTotals(
      form.items, form.discount, form.discountType, form.tax, form.taxType
    );

    if (editId) {
      const updated = orders.map(o => o.id === editId ? 
        { ...form, id: editId, subtotal, discountAmt, taxAmt, total, updatedAt: new Date().toISOString() } : o
      );
      setOrders(updated);
      setEditId(null);
    } else {
      const newOrder = {
        ...form,
        id: `PO${Date.now()}`,
        subtotal,
        discountAmt,
        taxAmt,
        total,
        createdAt: new Date().toISOString()
      };
      setOrders([newOrder, ...orders]);
    }
    resetForm();
    setShowForm(false);
  };

  const resetForm = () => {
    setForm({
      orderNo: `PO-${Date.now().toString().slice(-6)}`,
      supplierId: "",
      supplierName: "",
      orderDate: new Date().toISOString().split('T')[0],
      expectedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      quotationRef: "",
      items: [{ itemId: "", itemName: "", quantity: 1, rate: 0, amount: 0, unit: "", received: 0 }],
      subtotal: 0,
      discount: 0,
      discountType: "percentage",
      tax: 0,
      taxType: "gst",
      total: 0,
      shippingAddress: "",
      billingAddress: "",
      notes: "",
      status: "Draft",
      paymentTerms: "",
      shippingMethod: ""
    });
  };

  const handleEdit = (order) => {
    setForm(order);
    setEditId(order.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, no) => {
    if (window.confirm(`Delete order "${no}"?`)) {
      setOrders(orders.filter(o => o.id !== id));
    }
  };

  const updateStatus = (id, newStatus) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
  };

  const filteredOrders = orders.filter(o => 
    o.supplierName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.orderNo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalOrders = orders.length;
  const totalValue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const pendingOrders = orders.filter(o => o.status === "Draft" || o.status === "Confirmed").length;

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-shopping-cart"></i> Purchase Orders
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Create and manage supplier purchase orders</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Order'}
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-shopping-cart" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Orders</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalOrders}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-rupee-sign" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Value</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>₹{totalValue.toLocaleString()}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-clock" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Pending Orders</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{pendingOrders}</div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }}>
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px 28px' }}>
            <h3 style={{ margin: 0, color: 'white' }}>
              <i className="fas fa-shopping-cart"></i> {editId ? 'Edit Order' : 'Create Purchase Order'}
            </h3>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={{ padding: '28px' }}>
            {/* Form Fields */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
              <div>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Order No.</label>
                <input type="text" name="orderNo" value={form.orderNo} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} readOnly />
              </div>
              <div>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Supplier *</label>
                <select value={form.supplierId} onChange={(e) => handleSupplierChange(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} required>
                  <option value="">Select Supplier</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Order Date</label>
                <input type="date" name="orderDate" value={form.orderDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
              </div>
              <div>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Expected Delivery</label>
                <input type="date" name="expectedDelivery" value={form.expectedDelivery} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
              </div>
              <div>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Reference Quotation</label>
                <select value={form.quotationRef} onChange={(e) => { setForm({ ...form, quotationRef: e.target.value }); loadFromQuotation(e.target.value); }} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                  <option value="">Select Quotation</option>
                  {quotations.map(q => <option key={q.id} value={q.id}>{q.quotationNo} - {q.supplierName}</option>)}
                </select>
              </div>
            </div>

            {/* Items Table */}
            <h4 style={{ marginBottom: '16px' }}>Order Items</h4>
            <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8fafc' }}>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Item</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Qty</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Rate</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Amount</th>
                    <th style={{ padding: '12px', textAlign: 'center' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {form.items.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '8px' }}>
                        <select value={item.itemId} onChange={(e) => handleItemChange(idx, 'itemId', e.target.value)} style={{ width: '200px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                          <option value="">Select Item</option>
                          {items.map(i => <option key={i.id} value={i.id}>{i.name} ({i.sku})</option>)}
                        </select>
                      </td>
                      <td style={{ padding: '8px' }}>
                        <input type="number" value={item.quantity} onChange={(e) => handleItemChange(idx, 'quantity', parseFloat(e.target.value))} style={{ width: '80px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                      </td>
                      <td style={{ padding: '8px' }}>
                        <input type="number" value={item.rate} onChange={(e) => handleItemChange(idx, 'rate', parseFloat(e.target.value))} style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                      </td>
                      <td style={{ padding: '8px' }}>₹{item.amount?.toLocaleString()}</td>
                      <td style={{ padding: '8px', textAlign: 'center' }}>
                        {form.items.length > 1 && (
                          <button type="button" onClick={() => removeItemRow(idx)} style={{ background: '#fee2e2', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}>
                            🗑️
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button type="button" onClick={addItemRow} style={{ marginTop: '12px', background: '#667eea', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>
                + Add Item
              </button>
            </div>

            {/* Discount and Tax */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
              <div>
                <label>Discount</label>
                <input type="number" name="discount" value={form.discount} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
              </div>
              <div>
                <label>Discount Type</label>
                <select name="discountType" value={form.discountType} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                  <option value="percentage">%</option>
                  <option value="fixed">Fixed</option>
                </select>
              </div>
              <div>
                <label>Tax</label>
                <input type="number" name="tax" value={form.tax} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
              </div>
              <div>
                <label>Tax Type</label>
                <select name="taxType" value={form.taxType} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                  <option value="gst">GST %</option>
                  <option value="fixed">Fixed</option>
                </select>
              </div>
            </div>

            {/* Totals */}
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '24px', textAlign: 'right' }}>
              <p><strong>Subtotal:</strong> ₹{form.subtotal.toLocaleString()}</p>
              <p><strong>Total:</strong> <span style={{ fontSize: '20px', color: '#667eea' }}>₹{form.total.toLocaleString()}</span></p>
            </div>

            {/* Address and Notes */}
            <div style={{ marginBottom: '16px' }}>
              <label>Shipping Address</label>
              <textarea name="shippingAddress" rows="2" value={form.shippingAddress} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label>Notes</label>
              <textarea name="notes" rows="2" value={form.notes} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button type="submit" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
                Save Order
              </button>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', border: 'none', padding: '12px 32px', borderRadius: '40px', cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Orders Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left' }}>Order No.</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Supplier</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Order Date</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Delivery</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Total</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                  <i className="fas fa-shopping-cart" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                  No purchase orders found. Click "New Order" to get started.
                </td>
              </tr>
            ) : (
              filteredOrders.map(o => (
                <tr key={o.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px' }}><strong>{o.orderNo}</strong></td>
                  <td style={{ padding: '16px' }}>{o.supplierName}</td>
                  <td style={{ padding: '16px' }}>{o.orderDate}</td>
                  <td style={{ padding: '16px' }}>{o.expectedDelivery}</td>
                  <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600' }}>₹{o.total?.toLocaleString()}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <select 
                      value={o.status} 
                      onChange={(e) => updateStatus(o.id, e.target.value)} 
                      style={{ 
                        padding: '4px 12px', 
                        borderRadius: '40px', 
                        border: 'none', 
                        background: o.status === 'Delivered' ? '#dcfce7' : o.status === 'Cancelled' ? '#fee2e2' : '#fef3c7',
                        cursor: 'pointer'
                      }}>
                      <option>Draft</option>
                      <option>Confirmed</option>
                      <option>Shipped</option>
                      <option>Delivered</option>
                      <option>Cancelled</option>
                    </select>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <button onClick={() => handleEdit(o)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(o.id, o.orderNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}