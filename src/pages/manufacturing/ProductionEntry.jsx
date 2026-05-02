/* src/pages/manufacturing/ProductionEntry.jsx */
import { useState, useEffect } from "react";

export default function ProductionEntry() {
  const [entries, setEntries] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [boms, setBoms] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    entryNo: `PE-${Date.now().toString().slice(-8)}`,
    workOrderId: "",
    productId: "",
    productName: "",
    productSku: "",
    plannedQty: 0,
    producedQty: 1,
    rejectedQty: 0,
    entryDate: new Date().toISOString().split('T')[0],
    batchNo: "",
    operator: "",
    machine: "",
    notes: "",
    components: []
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedEntries = JSON.parse(localStorage.getItem("production_entries")) || [];
    setEntries(savedEntries);
    const savedWOs = JSON.parse(localStorage.getItem("work_orders")) || [];
    setWorkOrders(savedWOs);
    const savedBoms = JSON.parse(localStorage.getItem("boms")) || [];
    setBoms(savedBoms);
    const savedItems = JSON.parse(localStorage.getItem("items")) || [];
    setItems(savedItems);
  };

  useEffect(() => {
    localStorage.setItem("production_entries", JSON.stringify(entries));
  }, [entries]);

  const loadFromWorkOrder = (woId) => {
    const wo = workOrders.find(w => w.id == woId);
    if (wo) {
      const bom = boms.find(b => b.id == wo.bomId);
      const components = bom?.components.map(comp => ({
        itemId: comp.itemId,
        itemName: comp.itemName,
        sku: comp.sku,
        requiredQty: comp.quantity * wo.quantity,
        consumedQty: 0,
        unit: comp.unit,
        batchNo: "",
        status: "Pending"
      })) || [];

      setForm({
        ...form,
        workOrderId: wo.id,
        productId: wo.productId,
        productName: wo.productName,
        productSku: wo.productSku,
        plannedQty: wo.quantity,
        components: components
      });
    }
  };

  const handleComponentChange = (index, field, value) => {
    const updatedComponents = [...form.components];
    updatedComponents[index][field] = parseFloat(value) || 0;
    setForm({ ...form, components: updatedComponents });
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!form.workOrderId || !form.producedQty) {
      alert("Please select a work order and enter produced quantity");
      return;
    }

    // Update work order produced quantity
    const updatedWOs = workOrders.map(wo => {
      if (wo.id == form.workOrderId) {
        const alreadyProduced = entries.filter(e => e.workOrderId == form.workOrderId).reduce((sum, e) => sum + e.producedQty, 0);
        const newProduced = alreadyProduced + form.producedQty;
        const status = newProduced >= wo.quantity ? "Completed" : "In Progress";
        return { ...wo, producedQty: newProduced, status };
      }
      return wo;
    });
    setWorkOrders(updatedWOs);
    localStorage.setItem("work_orders", JSON.stringify(updatedWOs));

    // Update stock - deduct consumed materials
    const updatedItems = [...items];
    for (const comp of form.components) {
      if (comp.consumedQty > 0) {
        const itemIndex = updatedItems.findIndex(i => i.id == comp.itemId);
        if (itemIndex !== -1) {
          const currentStock = parseFloat(updatedItems[itemIndex].openingStock) || 0;
          updatedItems[itemIndex].openingStock = currentStock - comp.consumedQty;
        }
      }
    }
    localStorage.setItem("items", JSON.stringify(updatedItems));
    setItems(updatedItems);

    // Add finished goods to stock
    const productIndex = updatedItems.findIndex(i => i.id == form.productId);
    if (productIndex !== -1) {
      updatedItems[productIndex].openingStock = (parseFloat(updatedItems[productIndex].openingStock) || 0) + form.producedQty;
      localStorage.setItem("items", JSON.stringify(updatedItems));
    }

    const entryData = {
      ...form,
      id: editId || `PE${Date.now()}`,
      createdAt: new Date().toISOString(),
      createdBy: localStorage.getItem("user") || "System"
    };

    if (editId) {
      const updated = entries.map(e => e.id === editId ? entryData : e);
      setEntries(updated);
      setEditId(null);
    } else {
      setEntries([entryData, ...entries]);
    }

    resetForm();
    setShowForm(false);
    alert("Production entry recorded successfully!");
  };

  const resetForm = () => {
    setForm({
      entryNo: `PE-${Date.now().toString().slice(-8)}`,
      workOrderId: "",
      productId: "",
      productName: "",
      productSku: "",
      plannedQty: 0,
      producedQty: 1,
      rejectedQty: 0,
      entryDate: new Date().toISOString().split('T')[0],
      batchNo: "",
      operator: "",
      machine: "",
      notes: "",
      components: []
    });
  };

  const handleEdit = (entry) => { setForm(entry); setEditId(entry.id); setShowForm(true); };
  const handleDelete = (id, entryNo) => { if (window.confirm(`Delete production entry "${entryNo}"?`)) setEntries(entries.filter(e => e.id !== id)); };

  const filteredEntries = entries.filter(e => e.productName?.toLowerCase().includes(searchTerm.toLowerCase()) || e.entryNo?.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalProduced = entries.reduce((sum, e) => sum + e.producedQty, 0);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div><h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}><i className="fas fa-industry"></i> Production Entry</h1><p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Record manufacturing production and material consumption</p></div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}><i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Entry'}</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}><div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-industry" style={{ fontSize: '24px', color: '#667eea' }}></i></div><div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Entries</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{entries.length}</div></div></div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}><div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-box" style={{ fontSize: '24px', color: '#10b981' }}></i></div><div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Produced</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{totalProduced} Units</div></div></div>
      </div>

      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px' }}><i className="fas fa-industry"></i> {editId ? 'Edit Production Entry' : 'Record Production'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Entry No.</label><input type="text" name="entryNo" value={form.entryNo} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} readOnly /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Work Order *</label><select value={form.workOrderId} onChange={(e) => loadFromWorkOrder(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option value="">Select Work Order</option>{workOrders.filter(wo => wo.status !== "Completed").map(wo => <option key={wo.id} value={wo.id}>{wo.woNo} - {wo.productName} (Qty: {wo.quantity})</option>)}</select></div>
            {form.productName && (<><div><label>Product</label><input type="text" value={form.productName} readOnly style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} /></div><div><label>Planned Quantity</label><input type="text" value={form.plannedQty} readOnly style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} /></div></>)}
            <div><label>Produced Quantity *</label><input type="number" name="producedQty" value={form.producedQty} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Rejected Quantity</label><input type="number" name="rejectedQty" value={form.rejectedQty} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Entry Date</label><input type="date" name="entryDate" value={form.entryDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Batch No.</label><input type="text" name="batchNo" value={form.batchNo} onChange={handleChange} placeholder="Batch/Lot number" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Operator</label><input type="text" name="operator" value={form.operator} onChange={handleChange} placeholder="Operator name" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Machine</label><input type="text" name="machine" value={form.machine} onChange={handleChange} placeholder="Machine ID/Name" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
          </div>

          {form.components.length > 0 && (
            <>
              <h4 style={{ marginBottom: '16px' }}>Material Consumption</h4>
              <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr style={{ background: '#f8fafc' }}><th>Component</th><th style={{ textAlign: 'right' }}>Required</th><th style={{ textAlign: 'right' }}>Consumed *</th><th>Unit</th><th>Stock Status</th></tr></thead>
                  <tbody>{form.components.map((comp, idx) => {
                    const stock = items.find(i => i.id == comp.itemId)?.openingStock || 0;
                    const isLow = comp.consumedQty > stock;
                    return (<tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}><td><strong>{comp.itemName}</strong><br /><small>{comp.sku}</small></td><td style={{ textAlign: 'right' }}>{comp.requiredQty} {comp.unit}</td><td style={{ textAlign: 'right' }}><input type="number" value={comp.consumedQty} onChange={(e) => handleComponentChange(idx, 'consumedQty', e.target.value)} style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'right', background: isLow ? '#fee2e2' : 'white' }} /> {comp.unit}</td><td>{comp.unit}</td><td><span style={{ color: stock < comp.consumedQty ? '#dc2626' : '#10b981' }}>Stock: {stock} {comp.unit}</span>{isLow && <span style={{ color: '#dc2626', marginLeft: '8px' }}>⚠️ Insufficient</span>}</td></tr>);
                  })}</tbody>
                </table>
              </div>
            </>
          )}

          <div style={{ marginTop: '16px' }}><label>Notes</label><textarea name="notes" rows="2" value={form.notes} onChange={handleChange} placeholder="Production notes..." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}><button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}><i className="fas fa-save"></i> {editId ? 'Update Entry' : 'Save Entry'}</button><button onClick={() => setShowForm(false)} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>Cancel</button></div>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '16px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}><div style={{ flex: 1, position: 'relative' }}><i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i><input type="text" placeholder="Search by product or entry no..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} /></div><button onClick={() => setSearchTerm("")} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}><i className="fas fa-undo-alt"></i> Reset</button></div>

      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr style={{ background: '#f8fafc' }}><th>Entry No.</th><th>Date</th><th>Product</th><th>Produced</th><th>Rejected</th><th>Batch No.</th><th>Operator</th><th style={{ textAlign: 'center' }}>Actions</th></tr></thead>
          <tbody>{filteredEntries.map(e => (<tr key={e.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td><strong>{e.entryNo}</strong></td><td>{new Date(e.entryDate).toLocaleDateString()}</td><td>{e.productName}<br /><small>{e.productSku}</small></td><td style={{ textAlign: 'right' }}>{e.producedQty} units</td><td style={{ textAlign: 'right', color: '#dc2626' }}>{e.rejectedQty || 0}</td><td>{e.batchNo || '-'}</td><td>{e.operator || '-'}</td><td style={{ textAlign: 'center' }}><button onClick={() => handleEdit(e)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Edit</button><button onClick={() => handleDelete(e.id, e.entryNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Delete</button></td></tr>))}</tbody>
        </table>
      </div>
      <style>{`@keyframes slideIn { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}