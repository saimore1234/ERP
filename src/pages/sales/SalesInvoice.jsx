/* src/pages/sales/SalesInvoice.jsx - CORRECTED */
import { useState, useEffect } from "react";

export default function SalesInvoice() {
  const [invoices, setInvoices] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    invoiceNo: `INV-${Date.now().toString().slice(-8)}`,
    salesOrderId: "",
    customerId: "",
    customerName: "",
    customerGST: "",
    customerAddress: "",
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [],
    subtotal: 0,
    discount: 0,
    discountType: "percentage",
    tax: 18,
    taxType: "gst",
    total: 0,
    paidAmount: 0,
    paymentStatus: "Unpaid",
    notes: "",
    terms: "",
    placeOfSupply: "",
    transportMode: "",
    vehicleNo: "",
    orderRef: ""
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
    const savedInvoices = JSON.parse(localStorage.getItem("sales_invoices")) || [];
    setInvoices(savedInvoices);
    
    const savedOrders = JSON.parse(localStorage.getItem("sales_orders")) || [];
    setSalesOrders(savedOrders);
    
    const savedCustomers = JSON.parse(localStorage.getItem("customers")) || [];
    setCustomers(savedCustomers);
    
    const savedItems = JSON.parse(localStorage.getItem("items")) || [];
    setItems(savedItems);
  };

  useEffect(() => {
    localStorage.setItem("sales_invoices", JSON.stringify(invoices));
  }, [invoices]);

  const calculateTotals = (items, discount, discountType, tax, taxType) => {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    let discountAmt = discountType === "percentage" ? (subtotal * discount) / 100 : discount;
    let afterDiscount = subtotal - discountAmt;
    let taxAmt = taxType === "percentage" ? (afterDiscount * tax) / 100 : tax;
    const total = afterDiscount + taxAmt;
    return { subtotal, discountAmt, taxAmt, total };
  };

  const loadFromSalesOrder = (orderId) => {
    const order = salesOrders.find(o => o.id == orderId);
    if (order) {
      const customer = customers.find(c => c.id == order.customerId);
      const invoiceItems = order.items.map(item => ({
        itemId: item.itemId,
        itemName: item.itemName,
        hsnCode: item.hsnCode || "",
        quantity: item.quantity,
        rate: item.rate,
        amount: item.amount,
        unit: item.unit,
        discount: 0,
        taxRate: 18
      }));
      
      setForm({
        ...form,
        salesOrderId: order.id,
        customerId: order.customerId,
        customerName: customer?.name || order.customerName,
        customerGST: customer?.gst || "",
        customerAddress: customer?.address || "",
        items: invoiceItems,
        subtotal: order.subtotal,
        total: order.total,
        orderRef: order.orderNo
      });
      
      const totals = calculateTotals(invoiceItems, 0, "percentage", 18, "gst");
      setForm(prev => ({ ...prev, ...totals }));
    }
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...form.items];
    updatedItems[index][field] = value;
    
    if (field === 'quantity' || field === 'rate') {
      updatedItems[index].amount = updatedItems[index].quantity * updatedItems[index].rate;
    }
    
    setForm({ ...form, items: updatedItems });
    
    const { subtotal, discountAmt, taxAmt, total } = calculateTotals(
      updatedItems, form.discount, form.discountType, form.tax, form.taxType
    );
    setForm(prev => ({ ...prev, items: updatedItems, subtotal, total }));
  };

  const addItemRow = () => {
    setForm({
      ...form,
      items: [...form.items, { itemId: "", itemName: "", hsnCode: "", quantity: 1, rate: 0, amount: 0, unit: "", discount: 0, taxRate: 18 }]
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

  const handleSubmit = () => {
    if (!form.customerId || form.items.length === 0) {
      alert("Please select a customer and add at least one item");
      return;
    }

    const { subtotal, discountAmt, taxAmt, total } = calculateTotals(
      form.items, form.discount, form.discountType, form.tax, form.taxType
    );

    const invoiceData = {
      ...form,
      id: editId || `INV${Date.now()}`,
      subtotal,
      discountAmt,
      taxAmt,
      total,
      createdAt: new Date().toISOString(),
      createdBy: localStorage.getItem("user") || "System"
    };

    if (editId) {
      const updated = invoices.map(i => i.id === editId ? invoiceData : i);
      setInvoices(updated);
      setEditId(null);
    } else {
      setInvoices([invoiceData, ...invoices]);
    }
    
    resetForm();
    setShowForm(false);
    alert(editId ? "Invoice updated successfully!" : "Invoice created successfully!");
  };

  const resetForm = () => {
    setForm({
      invoiceNo: `INV-${Date.now().toString().slice(-8)}`,
      salesOrderId: "",
      customerId: "",
      customerName: "",
      customerGST: "",
      customerAddress: "",
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [],
      subtotal: 0,
      discount: 0,
      discountType: "percentage",
      tax: 18,
      taxType: "gst",
      total: 0,
      paidAmount: 0,
      paymentStatus: "Unpaid",
      notes: "",
      terms: "",
      placeOfSupply: "",
      transportMode: "",
      vehicleNo: "",
      orderRef: ""
    });
  };

  const handleEdit = (invoice) => {
    setForm(invoice);
    setEditId(invoice.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, invoiceNo) => {
    if (window.confirm(`Delete invoice "${invoiceNo}"? This action cannot be undone.`)) {
      setInvoices(invoices.filter(i => i.id !== id));
    }
  };

  const updatePaymentStatus = (id, status, amount) => {
    setInvoices(invoices.map(i => i.id === id ? { ...i, paymentStatus: status, paidAmount: amount } : i));
  };

  const generateInvoicePDF = (invoice) => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${invoice.invoiceNo}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; margin: 0; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px; }
          .title { font-size: 24px; font-weight: bold; margin: 0; }
          .invoice-details { display: flex; justify-content: space-between; margin-bottom: 20px; }
          .bill-to { width: 48%; }
          .shipping { width: 48%; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #000; padding: 8px; text-align: left; font-size: 12px; }
          th { background: #f0f0f0; }
          .totals { text-align: right; margin-top: 20px; }
          .footer { text-align: center; margin-top: 30px; border-top: 1px solid #000; padding-top: 15px; font-size: 11px; }
          @media print { body { margin: 0; padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">TAX INVOICE</h1>
          <p>AI ERP SYSTEM<br>123 Business Street, City - 400001<br>GST: 22AAAAA0000A1Z</p>
        </div>
        <div class="invoice-details">
          <div class="bill-to"><strong>Bill To:</strong><br>${invoice.customerName}<br>${invoice.customerGST ? `GST: ${invoice.customerGST}<br>` : ''}${invoice.customerAddress || 'Address not available'}</div>
          <div class="shipping"><strong>Invoice Details:</strong><br>Invoice No: ${invoice.invoiceNo}<br>Date: ${new Date(invoice.invoiceDate).toLocaleDateString()}<br>Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}</div>
        </div>
        <table><thead><tr><th>#</th><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>
          ${invoice.items.map((item, idx) => `<tr><td>${idx + 1}</td><td>${item.itemName}</td><td>${item.quantity}</td><td>₹${item.rate.toLocaleString()}</td><td>₹${item.amount.toLocaleString()}</td></tr>`).join('')}
        </tbody></table>
        <div class="totals"><p>Subtotal: ₹${invoice.subtotal.toLocaleString()}</p><p>Tax: ₹${(invoice.taxAmt || 0).toLocaleString()}</p><p><strong>Total: ₹${invoice.total.toLocaleString()}</strong></p></div>
        <div class="footer"><p>Thank you for your business!</p></div>
        <script>window.print(); setTimeout(() => window.close(), 1000);<\/script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const filteredInvoices = invoices.filter(i => {
    const matchesSearch = i.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          i.invoiceNo?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || i.paymentStatus === statusFilter;
    const matchesDate = (!startDate || new Date(i.invoiceDate) >= new Date(startDate)) &&
                        (!endDate || new Date(i.invoiceDate) <= new Date(endDate));
    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalInvoices = invoices.length;
  const totalAmount = invoices.reduce((sum, i) => sum + (i.total || 0), 0);
  const pendingAmount = invoices.filter(i => i.paymentStatus !== "Paid").reduce((sum, i) => sum + ((i.total || 0) - (i.paidAmount || 0)), 0);
  const paidAmount = invoices.filter(i => i.paymentStatus === "Paid").reduce((sum, i) => sum + (i.total || 0), 0);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-file-invoice-dollar"></i> Sales Invoices
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Create and manage customer invoices</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Invoice'}
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-file-invoice" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Invoices</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{totalInvoices}</div></div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-rupee-sign" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Amount</div><div style={{ fontSize: '28px', fontWeight: '700' }}>₹{totalAmount.toLocaleString()}</div></div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-clock" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Pending Amount</div><div style={{ fontSize: '28px', fontWeight: '700' }}>₹{pendingAmount.toLocaleString()}</div></div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#8b5cf620', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#8b5cf6' }}></i>
          </div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Received Amount</div><div style={{ fontSize: '28px', fontWeight: '700' }}>₹{paidAmount.toLocaleString()}</div></div>
        </div>
      </div>

      {/* Invoice Form */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}><i className="fas fa-file-invoice"></i> {editId ? 'Edit Invoice' : 'Create New Invoice'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Invoice No.</label><input type="text" name="invoiceNo" value={form.invoiceNo} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} readOnly /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Reference Sales Order</label><select value={form.salesOrderId} onChange={(e) => loadFromSalesOrder(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option value="">Select Sales Order</option>{salesOrders.map(order => (<option key={order.id} value={order.id}>{order.orderNo} - {order.customerName}</option>))}</select></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Invoice Date</label><input type="date" name="invoiceDate" value={form.invoiceDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Due Date</label><input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
          </div>

          {form.customerId && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Customer</label><input type="text" value={form.customerName} readOnly style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} /></div>
                <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>GST Number</label><input type="text" value={form.customerGST || '-'} readOnly style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} /></div>
              </div>

              <h4 style={{ marginBottom: '16px' }}>Invoice Items</h4>
              <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}><th style={{ padding: '12px', textAlign: 'left' }}>Item</th><th style={{ padding: '12px', textAlign: 'center' }}>Qty</th><th style={{ padding: '12px', textAlign: 'right' }}>Rate</th><th style={{ padding: '12px', textAlign: 'right' }}>Amount</th><th style={{ padding: '12px', textAlign: 'center' }}></th></tr></thead>
                  <tbody>
                    {form.items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px' }}>
                          <select value={item.itemId} onChange={(e) => { const selectedItem = items.find(i => i.id == e.target.value); if (selectedItem) { handleItemChange(idx, 'itemId', e.target.value); handleItemChange(idx, 'itemName', selectedItem.name); handleItemChange(idx, 'rate', selectedItem.price); handleItemChange(idx, 'unit', selectedItem.unit); } }} style={{ width: '200px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                            <option value="">Select Item</option>
                            {items.map(i => <option key={i.id} value={i.id}>{i.name} ({i.sku})</option>)}
                          </select>
                        </td>
                        <td style={{ padding: '8px' }}><input type="number" value={item.quantity} onChange={(e) => handleItemChange(idx, 'quantity', parseFloat(e.target.value))} style={{ width: '80px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} /></td>
                        <td style={{ padding: '8px' }}><input type="number" value={item.rate} onChange={(e) => handleItemChange(idx, 'rate', parseFloat(e.target.value))} style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} /></td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>₹{item.amount?.toLocaleString()}</td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>{form.items.length > 1 && (<button onClick={() => removeItemRow(idx)} style={{ background: '#fee2e2', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}><i className="fas fa-trash"></i></button>)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button onClick={addItemRow} style={{ marginTop: '12px', background: '#667eea', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}><i className="fas fa-plus"></i> Add Item</button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                <div><label>Discount</label><input type="number" name="discount" value={form.discount} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
                <div><label>Discount Type</label><select name="discountType" value={form.discountType} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option value="percentage">Percentage (%)</option><option value="fixed">Fixed Amount</option></select></div>
                <div><label>Tax (GST)</label><input type="number" name="tax" value={form.tax} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
                <div><label>Tax Type</label><select name="taxType" value={form.taxType} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option value="gst">GST %</option><option value="fixed">Fixed Amount</option></select></div>
              </div>

              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '24px', textAlign: 'right' }}>
                <p><strong>Subtotal:</strong> ₹{form.subtotal.toLocaleString()}</p>
                <p><strong>Total:</strong> <span style={{ fontSize: '20px', color: '#667eea' }}>₹{form.total.toLocaleString()}</span></p>
              </div>

              <div><label>Notes</label><textarea name="notes" rows="2" value={form.notes} onChange={handleChange} placeholder="Additional notes" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            </>
          )}

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} disabled={!form.customerId} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer', opacity: !form.customerId ? 0.5 : 1 }}><i className="fas fa-save"></i> {editId ? 'Update Invoice' : 'Save Invoice'}</button>
            <button onClick={() => setShowForm(false)} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}><i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i><input type="text" placeholder="Search by customer or invoice no..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} /></div>
        <input type="date" placeholder="From Date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <input type="date" placeholder="To Date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }}><option value="">All Status</option><option>Unpaid</option><option>Partial</option><option>Paid</option></select>
        <button onClick={() => { setSearchTerm(""); setStartDate(""); setEndDate(""); setStatusFilter(""); }} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}><i className="fas fa-undo-alt"></i> Reset</button>
      </div>

      {/* Invoices Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}><th style={{ padding: '16px', textAlign: 'left' }}>Invoice No.</th><th style={{ padding: '16px', textAlign: 'left' }}>Date</th><th style={{ padding: '16px', textAlign: 'left' }}>Customer</th><th style={{ padding: '16px', textAlign: 'right' }}>Total</th><th style={{ padding: '16px', textAlign: 'center' }}>Status</th><th style={{ padding: '16px', textAlign: 'center' }}>Actions</th></tr></thead>
          <tbody>
            {filteredInvoices.length === 0 ? (
              <tr><td colSpan="6" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}><i className="fas fa-file-invoice" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>No invoices found</td></tr>
            ) : (
              filteredInvoices.map(inv => (
                <tr key={inv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px' }}><strong>{inv.invoiceNo}</strong></td>
                  <td style={{ padding: '16px' }}>{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                  <td style={{ padding: '16px' }}>{inv.customerName}</td>
                  <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600' }}>₹{inv.total?.toLocaleString()}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <select value={inv.paymentStatus} onChange={(e) => updatePaymentStatus(inv.id, e.target.value, inv.paidAmount)} style={{ padding: '4px 12px', borderRadius: '40px', border: 'none', background: inv.paymentStatus === 'Paid' ? '#dcfce7' : inv.paymentStatus === 'Partial' ? '#fef3c7' : '#fee2e2', color: inv.paymentStatus === 'Paid' ? '#15803d' : inv.paymentStatus === 'Partial' ? '#d97706' : '#991b1b', cursor: 'pointer' }}>
                      <option>Unpaid</option><option>Partial</option><option>Paid</option>
                    </select>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <button onClick={() => generateInvoicePDF(inv)} style={{ marginRight: '8px', background: '#e0e7ff', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#4f46e5' }}><i className="fas fa-print"></i></button>
                    <button onClick={() => handleEdit(inv)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }}><i className="fas fa-edit"></i></button>
                    <button onClick={() => handleDelete(inv.id, inv.invoiceNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }}><i className="fas fa-trash"></i></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
              <td colSpan="3" style={{ padding: '12px 16px', fontWeight: '600' }}>Total</td>
              <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: '700' }}>₹{filteredInvoices.reduce((sum, i) => sum + (i.total || 0), 0).toLocaleString()}</td>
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