/* src/pages/purchase/PurchaseInvoice.jsx */
import { useState, useEffect } from "react";

export default function PurchaseInvoice() {
  const [invoices, setInvoices] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [form, setForm] = useState({
    invoiceNo: `PI-${Date.now().toString().slice(-6)}`,
    purchaseOrderId: "",
    supplierId: "",
    supplierName: "",
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [],
    subtotal: 0,
    discount: 0,
    tax: 0,
    total: 0,
    paidAmount: 0,
    paymentStatus: "Unpaid",
    notes: ""
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("purchase_invoices")) || [];
    setInvoices(saved);
    const savedSuppliers = JSON.parse(localStorage.getItem("suppliers")) || [];
    setSuppliers(savedSuppliers);
    const savedOrders = JSON.parse(localStorage.getItem("purchase_orders")) || [];
    setPurchaseOrders(savedOrders);
  }, []);

  useEffect(() => {
    localStorage.setItem("purchase_invoices", JSON.stringify(invoices));
  }, [invoices]);

  const loadFromPurchaseOrder = (orderId) => {
    const order = purchaseOrders.find(o => o.id == orderId);
    if (order) {
      setForm({
        ...form,
        purchaseOrderId: order.id,
        supplierId: order.supplierId,
        supplierName: order.supplierName,
        items: order.items.map(i => ({ ...i, received: i.quantity })),
        subtotal: order.subtotal,
        discount: order.discount,
        tax: order.tax,
        total: order.total
      });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = () => {
    if (!form.supplierId) {
      alert("Please select a purchase order or supplier");
      return;
    }

    if (editId) {
      const updated = invoices.map(i => i.id === editId ? 
        { ...form, id: editId, updatedAt: new Date().toISOString() } : i
      );
      setInvoices(updated);
      setEditId(null);
    } else {
      const newInvoice = {
        ...form,
        id: `PI${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setInvoices([newInvoice, ...invoices]);
    }
    resetForm();
    setShowForm(false);
  };

  const resetForm = () => {
    setForm({
      invoiceNo: `PI-${Date.now().toString().slice(-6)}`,
      purchaseOrderId: "",
      supplierId: "",
      supplierName: "",
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [],
      subtotal: 0,
      discount: 0,
      tax: 0,
      total: 0,
      paidAmount: 0,
      paymentStatus: "Unpaid",
      notes: ""
    });
  };

  const handleEdit = (invoice) => {
    setForm(invoice);
    setEditId(invoice.id);
    setShowForm(true);
  };

  const handleDelete = (id, no) => {
    if (window.confirm(`Delete invoice "${no}"?`)) {
      setInvoices(invoices.filter(i => i.id !== id));
    }
  };

  const updatePaymentStatus = (id, status, amount) => {
    setInvoices(invoices.map(i => i.id === id ? { ...i, paymentStatus: status, paidAmount: amount } : i));
  };

  const filteredInvoices = invoices.filter(i => 
    i.supplierName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.invoiceNo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalInvoices = invoices.length;
  const totalAmount = invoices.reduce((sum, i) => sum + (i.total || 0), 0);
  const pendingAmount = invoices.filter(i => i.paymentStatus !== "Paid").reduce((sum, i) => sum + ((i.total || 0) - (i.paidAmount || 0)), 0);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-file-invoice"></i> Purchase Invoices
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Manage supplier invoices and payments</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Invoice'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-file-invoice" style={{ fontSize: '24px', color: '#667eea' }}></i></div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Invoices</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{totalInvoices}</div></div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-rupee-sign" style={{ fontSize: '24px', color: '#10b981' }}></i></div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Amount</div><div style={{ fontSize: '28px', fontWeight: '700' }}>₹{totalAmount.toLocaleString()}</div></div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-clock" style={{ fontSize: '24px', color: '#f59e0b' }}></i></div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Pending Payment</div><div style={{ fontSize: '28px', fontWeight: '700' }}>₹{pendingAmount.toLocaleString()}</div></div>
        </div>
      </div>

      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px' }}>
          <h3 style={{ marginBottom: '20px' }}>{editId ? 'Edit Invoice' : 'Create Purchase Invoice'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Invoice No.</label><input type="text" name="invoiceNo" value={form.invoiceNo} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} readOnly /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Reference Purchase Order</label><select value={form.purchaseOrderId} onChange={(e) => loadFromPurchaseOrder(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option value="">Select PO</option>{purchaseOrders.map(o => <option key={o.id} value={o.id}>{o.orderNo} - {o.supplierName}</option>)}</select></div>
            <div><label>Invoice Date</label><input type="date" name="invoiceDate" value={form.invoiceDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Due Date</label><input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
          </div>

          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
            <p><strong>Supplier:</strong> {form.supplierName}</p>
            <p><strong>Subtotal:</strong> ₹{form.subtotal.toLocaleString()}</p>
            <p><strong>Discount:</strong> ₹{form.discount}</p>
            <p><strong>Tax:</strong> ₹{form.tax}</p>
            <p><strong style={{ fontSize: '18px', color: '#667eea' }}>Total: ₹{form.total.toLocaleString()}</strong></p>
          </div>

          <div className="form-group"><label>Payment Status</label><select name="paymentStatus" value={form.paymentStatus} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option>Unpaid</option><option>Partial</option><option>Paid</option></select></div>
          {form.paymentStatus === "Partial" && <div style={{ marginTop: '16px' }}><label>Paid Amount</label><input type="number" name="paidAmount" value={form.paidAmount} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>}
          <div style={{ marginTop: '16px' }}><label>Notes</label><textarea name="notes" rows="2" value={form.notes} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}>Save Invoice</button>
            <button onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', border: 'none', padding: '12px 32px', borderRadius: '40px', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: '#f8fafc' }}><th style={{ padding: '16px', textAlign: 'left' }}>Invoice No.</th><th>Supplier</th><th>Invoice Date</th><th>Due Date</th><th style={{ textAlign: 'right' }}>Total</th><th>Payment Status</th><th style={{ textAlign: 'center' }}>Actions</th></tr></thead>
          <tbody>
            {filteredInvoices.map(i => (
              <tr key={i.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '16px' }}><strong>{i.invoiceNo}</strong></td>
                <td style={{ padding: '16px' }}>{i.supplierName}</td>
                <td style={{ padding: '16px' }}>{i.invoiceDate}</td>
                <td style={{ padding: '16px' }}>{i.dueDate}</td>
                <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600' }}>₹{i.total?.toLocaleString()}</td>
                <td style={{ padding: '16px' }}><select value={i.paymentStatus} onChange={(e) => updatePaymentStatus(i.id, e.target.value, i.paidAmount)} style={{ padding: '4px 12px', borderRadius: '40px', border: 'none', background: i.paymentStatus === 'Paid' ? '#dcfce7' : i.paymentStatus === 'Partial' ? '#fef3c7' : '#fee2e2' }}><option>Unpaid</option><option>Partial</option><option>Paid</option></select></td>
                <td style={{ padding: '16px', textAlign: 'center' }}><button onClick={() => handleEdit(i)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Edit</button><button onClick={() => handleDelete(i.id, i.invoiceNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}