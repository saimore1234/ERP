/* src/pages/purchase/PurchaseQuotation.jsx */
import { useState, useEffect } from "react";

export default function PurchaseQuotation() {
  const [quotations, setQuotations] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    quotationNo: `PQ-${Date.now().toString().slice(-6)}`,
    supplierId: "",
    supplierName: "",
    quotationDate: new Date().toISOString().split('T')[0],
    validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [{ itemId: "", itemName: "", quantity: 1, rate: 0, amount: 0, unit: "" }],
    subtotal: 0,
    discount: 0,
    discountType: "percentage",
    tax: 0,
    taxType: "gst",
    total: 0,
    notes: "",
    status: "Draft",
    deliveryTerms: "",
    paymentTerms: ""
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("purchase_quotations")) || [];
    setQuotations(saved);
    const savedSuppliers = JSON.parse(localStorage.getItem("suppliers")) || [];
    setSuppliers(savedSuppliers);
    const savedItems = JSON.parse(localStorage.getItem("items")) || [];
    setItems(savedItems);
  }, []);

  useEffect(() => {
    localStorage.setItem("purchase_quotations", JSON.stringify(quotations));
  }, [quotations]);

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
    
    const { subtotal, discountAmt, taxAmt, total } = calculateTotals(
      updatedItems, form.discount, form.discountType, form.tax, form.taxType
    );
    setForm(prev => ({ ...prev, items: updatedItems, subtotal, total }));
  };

  const addItemRow = () => {
    setForm({
      ...form,
      items: [...form.items, { itemId: "", itemName: "", quantity: 1, rate: 0, amount: 0, unit: "" }]
    });
  };

  const removeItemRow = (index) => {
    if (form.items.length > 1) {
      const updatedItems = form.items.filter((_, i) => i !== index);
      const { subtotal, discountAmt, taxAmt, total } = calculateTotals(
        updatedItems, form.discount, form.discountType, form.tax, form.taxType
      );
      setForm({ ...form, items: updatedItems, subtotal, total });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    if (name === 'discount' || name === 'discountType' || name === 'tax' || name === 'taxType') {
      const { subtotal, discountAmt, taxAmt, total } = calculateTotals(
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

  const handleSubmit = () => {
    if (!form.supplierId || form.items.length === 0) {
      alert("Please select a supplier and add at least one item");
      return;
    }

    const { subtotal, discountAmt, taxAmt, total } = calculateTotals(
      form.items, form.discount, form.discountType, form.tax, form.taxType
    );

    if (editId) {
      const updated = quotations.map(q => q.id === editId ? 
        { ...form, id: editId, subtotal, discountAmt, taxAmt, total, updatedAt: new Date().toISOString() } : q
      );
      setQuotations(updated);
      setEditId(null);
    } else {
      const newQuotation = {
        ...form,
        id: `PQ${Date.now()}`,
        subtotal,
        discountAmt,
        taxAmt,
        total,
        createdAt: new Date().toISOString()
      };
      setQuotations([newQuotation, ...quotations]);
    }
    resetForm();
    setShowForm(false);
  };

  const resetForm = () => {
    setForm({
      quotationNo: `PQ-${Date.now().toString().slice(-6)}`,
      supplierId: "",
      supplierName: "",
      quotationDate: new Date().toISOString().split('T')[0],
      validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [{ itemId: "", itemName: "", quantity: 1, rate: 0, amount: 0, unit: "" }],
      subtotal: 0,
      discount: 0,
      discountType: "percentage",
      tax: 0,
      taxType: "gst",
      total: 0,
      notes: "",
      status: "Draft",
      deliveryTerms: "",
      paymentTerms: ""
    });
  };

  const handleEdit = (quotation) => {
    setForm(quotation);
    setEditId(quotation.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, no) => {
    if (window.confirm(`Delete quotation "${no}"?`)) {
      setQuotations(quotations.filter(q => q.id !== id));
    }
  };

  const updateStatus = (id, newStatus) => {
    setQuotations(quotations.map(q => q.id === id ? { ...q, status: newStatus } : q));
  };

  const filteredQuotations = quotations.filter(q => {
    const matchesSearch = q.supplierName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          q.quotationNo?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalQuotations = quotations.length;
  const totalValue = quotations.reduce((sum, q) => sum + (q.total || 0), 0);
  const pendingQuotations = quotations.filter(q => q.status === "Draft" || q.status === "Sent").length;

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-file-pdf"></i> Purchase Quotations
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Request and manage supplier quotations</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Quotation'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-file-pdf" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Quotations</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{totalQuotations}</div></div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-rupee-sign" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Value</div><div style={{ fontSize: '28px', fontWeight: '700' }}>₹{totalValue.toLocaleString()}</div></div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-clock" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Pending</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{pendingQuotations}</div></div>
        </div>
      </div>

      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }}>
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px 28px' }}>
            <h3 style={{ margin: 0, color: 'white' }}><i className="fas fa-file-pdf"></i> {editId ? 'Edit Quotation' : 'Create Purchase Quotation'}</h3>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={{ padding: '28px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
              <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Quotation No.</label><input type="text" name="quotationNo" value={form.quotationNo} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} readOnly /></div>
              <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Supplier *</label><select value={form.supplierId} onChange={(e) => handleSupplierChange(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} required><option value="">Select Supplier</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
              <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Quotation Date</label><input type="date" name="quotationDate" value={form.quotationDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
              <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Valid Until</label><input type="date" name="validUntil" value={form.validUntil} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            </div>

            <h4 style={{ marginBottom: '16px' }}>Items</h4>
            <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ background: '#f8fafc' }}><th style={{ padding: '12px', textAlign: 'left' }}>Item</th><th>Qty</th><th>Rate</th><th>Amount</th><th></th></tr></thead>
                <tbody>
                  {form.items.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '8px' }}><select value={item.itemId} onChange={(e) => handleItemChange(idx, 'itemId', e.target.value)} style={{ width: '200px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }}><option value="">Select Item</option>{items.map(i => <option key={i.id} value={i.id}>{i.name} ({i.sku})</option>)}</select></td>
                      <td style={{ padding: '8px' }}><input type="number" value={item.quantity} onChange={(e) => handleItemChange(idx, 'quantity', parseFloat(e.target.value))} style={{ width: '80px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} /></td>
                      <td style={{ padding: '8px' }}><input type="number" value={item.rate} onChange={(e) => handleItemChange(idx, 'rate', parseFloat(e.target.value))} style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }} /></td>
                      <td style={{ padding: '8px' }}>₹{item.amount.toLocaleString()}</td>
                      <td style={{ padding: '8px' }}>{form.items.length > 1 && <button type="button" onClick={() => removeItemRow(idx)} style={{ background: '#fee2e2', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}>🗑️</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button type="button" onClick={addItemRow} style={{ marginTop: '12px', background: '#667eea', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>+ Add Item</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
              <div><label>Discount</label><input type="number" name="discount" value={form.discount} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
              <div><label>Discount Type</label><select name="discountType" value={form.discountType} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option value="percentage">%</option><option value="fixed">Fixed</option></select></div>
              <div><label>Tax</label><input type="number" name="tax" value={form.tax} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
              <div><label>Tax Type</label><select name="taxType" value={form.taxType} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option value="gst">GST %</option><option value="fixed">Fixed</option></select></div>
            </div>

            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '24px', textAlign: 'right' }}>
              <p><strong>Subtotal:</strong> ₹{form.subtotal.toLocaleString()}</p>
              <p><strong>Total:</strong> <span style={{ fontSize: '20px', color: '#667eea' }}>₹{form.total.toLocaleString()}</span></p>
            </div>

            <div><label>Notes</label><textarea name="notes" rows="3" value={form.notes} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button type="submit" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}>Save Quotation</button>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', border: 'none', padding: '12px 32px', borderRadius: '40px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            <th style={{ padding: '16px', textAlign: 'left' }}>Quotation No.</th><th>Supplier</th><th>Date</th><th style={{ textAlign: 'right' }}>Total</th><th>Status</th><th style={{ textAlign: 'center' }}>Actions</th>
          </tr></thead>
          <tbody>
            {filteredQuotations.map(q => (
              <tr key={q.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '16px' }}><strong>{q.quotationNo}</strong></td>
                <td style={{ padding: '16px' }}>{q.supplierName}</td>
                <td style={{ padding: '16px' }}>{q.quotationDate}</td>
                <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600' }}>₹{q.total.toLocaleString()}</td>
                <td style={{ padding: '16px' }}><select value={q.status} onChange={(e) => updateStatus(q.id, e.target.value)} style={{ padding: '4px 12px', borderRadius: '40px', border: 'none', background: q.status === 'Approved' ? '#dcfce7' : q.status === 'Rejected' ? '#fee2e2' : '#fef3c7' }}><option>Draft</option><option>Sent</option><option>Approved</option><option>Rejected</option></select></td>
                <td style={{ padding: '16px', textAlign: 'center' }}><button onClick={() => handleEdit(q)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Edit</button><button onClick={() => handleDelete(q.id, q.quotationNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Delete</button></td>
                </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}