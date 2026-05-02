/* src/pages/manufacturing/BOM.jsx - Bill of Materials */
import { useState, useEffect } from "react";

export default function BOM() {
  const [boms, setBoms] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    bomNo: `BOM-${Date.now().toString().slice(-8)}`,
    productId: "",
    productName: "",
    productSku: "",
    productUnit: "",
    quantity: 1,
    components: [{ itemId: "", itemName: "", sku: "", quantity: 1, unit: "", wastage: 0, cost: 0, total: 0 }],
    totalCost: 0,
    version: "1.0",
    status: "Active",
    remarks: ""
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedBoms = JSON.parse(localStorage.getItem("boms")) || [];
    setBoms(savedBoms);
    const savedItems = JSON.parse(localStorage.getItem("items")) || [];
    setItems(savedItems);
  };

  useEffect(() => {
    localStorage.setItem("boms", JSON.stringify(boms));
  }, [boms]);

  const calculateTotalCost = (components) => {
    const total = components.reduce((sum, comp) => sum + (parseFloat(comp.total) || 0), 0);
    return total;
  };

  const handleComponentChange = (index, field, value) => {
    const updatedComponents = [...form.components];
    const numValue = parseFloat(value) || 0;
    updatedComponents[index][field] = numValue;

    if (field === 'itemId') {
      const selectedItem = items.find(i => i.id == value);
      if (selectedItem) {
        updatedComponents[index].itemName = selectedItem.name;
        updatedComponents[index].sku = selectedItem.sku;
        updatedComponents[index].unit = selectedItem.unit || "Nos";
        updatedComponents[index].cost = selectedItem.cost || selectedItem.price || 0;
        updatedComponents[index].total = (updatedComponents[index].quantity || 1) * (updatedComponents[index].cost || 0);
      }
    }

    if (field === 'quantity' || field === 'cost') {
      updatedComponents[index].total = (updatedComponents[index].quantity || 0) * (updatedComponents[index].cost || 0);
    }

    const totalCost = calculateTotalCost(updatedComponents);
    setForm({ ...form, components: updatedComponents, totalCost });
  };

  const addComponentRow = () => {
    setForm({
      ...form,
      components: [...form.components, { itemId: "", itemName: "", sku: "", quantity: 1, unit: "", wastage: 0, cost: 0, total: 0 }]
    });
  };

  const removeComponentRow = (index) => {
    if (form.components.length > 1) {
      const updatedComponents = form.components.filter((_, i) => i !== index);
      const totalCost = calculateTotalCost(updatedComponents);
      setForm({ ...form, components: updatedComponents, totalCost });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleProductSelect = (productId) => {
    const product = items.find(i => i.id == productId);
    if (product) {
      setForm({
        ...form,
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        productUnit: product.unit || "Nos"
      });
    }
  };

  const handleSubmit = () => {
    if (!form.productId || form.components.length === 0) {
      alert("Please select a product and add at least one component");
      return;
    }

    const bomData = {
      ...form,
      id: editId || `BOM${Date.now()}`,
      createdAt: new Date().toISOString(),
      createdBy: localStorage.getItem("user") || "System"
    };

    if (editId) {
      const updated = boms.map(b => b.id === editId ? bomData : b);
      setBoms(updated);
      setEditId(null);
    } else {
      setBoms([bomData, ...boms]);
    }

    resetForm();
    setShowForm(false);
    alert("BOM saved successfully!");
  };

  const resetForm = () => {
    setForm({
      bomNo: `BOM-${Date.now().toString().slice(-8)}`,
      productId: "",
      productName: "",
      productSku: "",
      productUnit: "",
      quantity: 1,
      components: [{ itemId: "", itemName: "", sku: "", quantity: 1, unit: "", wastage: 0, cost: 0, total: 0 }],
      totalCost: 0,
      version: "1.0",
      status: "Active",
      remarks: ""
    });
  };

  const handleEdit = (bom) => {
    setForm(bom);
    setEditId(bom.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, bomNo) => {
    if (window.confirm(`Delete BOM "${bomNo}"? This action cannot be undone.`)) {
      setBoms(boms.filter(b => b.id !== id));
    }
  };

  const filteredBoms = boms.filter(b =>
    b.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.bomNo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalBoms = boms.length;
  const activeBoms = boms.filter(b => b.status === "Active").length;

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-cubes"></i> Bill of Materials (BOM)
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Define product structures and component requirements</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New BOM'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-cubes" style={{ fontSize: '24px', color: '#667eea' }}></i></div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Total BOMs</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{totalBoms}</div></div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#10b981' }}></i></div>
          <div><div style={{ fontSize: '13px', color: '#64748b' }}>Active BOMs</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{activeBoms}</div></div>
        </div>
      </div>

      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}><i className="fas fa-cubes"></i> {editId ? 'Edit BOM' : 'Create BOM'}</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>BOM No.</label><input type="text" name="bomNo" value={form.bomNo} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} readOnly /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Finished Product *</label><select value={form.productId} onChange={(e) => handleProductSelect(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option value="">Select Product</option>{items.filter(i => i.status === "Active").map(i => <option key={i.id} value={i.id}>{i.name} ({i.sku})</option>)}</select></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Quantity per BOM</label><input type="number" name="quantity" value={form.quantity} onChange={handleChange} step="any" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Version</label><input type="text" name="version" value={form.version} onChange={handleChange} placeholder="1.0" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Status</label><select name="status" value={form.status} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option>Active</option><option>Inactive</option><option>Under Review</option></select></div>
          </div>

          <h4 style={{ marginBottom: '16px' }}>Components / Raw Materials</h4>
          <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}><th style={{ padding: '10px', textAlign: 'left' }}>Component</th><th style={{ padding: '10px', textAlign: 'center' }}>Qty</th><th style={{ padding: '10px', textAlign: 'center' }}>Unit</th><th style={{ padding: '10px', textAlign: 'center' }}>Wastage %</th><th style={{ padding: '10px', textAlign: 'right' }}>Cost</th><th style={{ padding: '10px', textAlign: 'right' }}>Total</th><th style={{ padding: '10px', textAlign: 'center' }}></th></tr></thead>
              <tbody>
                {form.components.map((comp, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '8px' }}><select value={comp.itemId} onChange={(e) => handleComponentChange(idx, 'itemId', e.target.value)} style={{ width: '250px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px' }}><option value="">Select Component</option>{items.filter(i => i.id !== form.productId).map(i => <option key={i.id} value={i.id}>{i.name} ({i.sku})</option>)}</select></td>
                    <td style={{ padding: '8px' }}><input type="number" value={comp.quantity} onChange={(e) => handleComponentChange(idx, 'quantity', e.target.value)} style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center' }} /></td>
                    <td style={{ padding: '8px', textAlign: 'center' }}>{comp.unit || '-'}</td>
                    <td style={{ padding: '8px' }}><input type="number" value={comp.wastage} onChange={(e) => handleComponentChange(idx, 'wastage', e.target.value)} style={{ width: '80px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center' }} />%</td>
                    <td style={{ padding: '8px', textAlign: 'right' }}><input type="number" value={comp.cost} onChange={(e) => handleComponentChange(idx, 'cost', e.target.value)} style={{ width: '120px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'right' }} /></td>
                    <td style={{ padding: '8px', textAlign: 'right' }}>₹{comp.total?.toLocaleString() || 0}</td>
                    <td style={{ padding: '8px', textAlign: 'center' }}>{form.components.length > 1 && <button onClick={() => removeComponentRow(idx)} style={{ background: '#fee2e2', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}><i className="fas fa-trash"></i></button>}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}><td colSpan="5" style={{ padding: '10px', textAlign: 'right', fontWeight: '600' }}>Total BOM Cost:</td><td style={{ padding: '10px', textAlign: 'right', fontWeight: '700', color: '#059669' }}>₹{form.totalCost.toLocaleString()}</td><td></td></tr></tfoot>
            </table>
            <button onClick={addComponentRow} style={{ marginTop: '12px', background: '#667eea', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}><i className="fas fa-plus"></i> Add Component</button>
          </div>

          <div style={{ marginTop: '16px' }}><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Remarks</label><textarea name="remarks" rows="2" value={form.remarks} onChange={handleChange} placeholder="Additional notes..." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}><i className="fas fa-save"></i> {editId ? 'Update BOM' : 'Save BOM'}</button>
            <button onClick={() => setShowForm(false)} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '16px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, position: 'relative' }}><i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i><input type="text" placeholder="Search by BOM No, Product..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} /></div>
        <button onClick={() => setSearchTerm("")} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}><i className="fas fa-undo-alt"></i> Reset</button>
      </div>

      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}><th style={{ padding: '16px', textAlign: 'left' }}>BOM No.</th><th>Product</th><th>Components</th><th style={{ textAlign: 'right' }}>Total Cost</th><th>Version</th><th>Status</th><th style={{ textAlign: 'center' }}>Actions</th></tr></thead>
          <tbody>{filteredBoms.map(b => (<tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td style={{ padding: '16px' }}><strong>{b.bomNo}</strong></td><td>{b.productName}<br /><small>{b.productSku}</small></td><td>{b.components?.length || 0} items</td><td style={{ textAlign: 'right', fontWeight: '600' }}>₹{b.totalCost?.toLocaleString()}</td><td>{b.version}</td><td><span style={{ padding: '4px 12px', borderRadius: '40px', fontSize: '11px', background: b.status === 'Active' ? '#dcfce7' : '#fee2e2', color: b.status === 'Active' ? '#15803d' : '#991b1b' }}>{b.status}</span></td><td style={{ textAlign: 'center' }}><button onClick={() => handleEdit(b)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Edit</button><button onClick={() => handleDelete(b.id, b.bomNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Delete</button></td></tr>))}</tbody>
        </table>
      </div>
      <style>{`@keyframes slideIn { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}