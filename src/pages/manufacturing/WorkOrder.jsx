/* src/pages/manufacturing/WorkOrder.jsx */
import { useState, useEffect } from "react";

export default function WorkOrder() {
  const [workOrders, setWorkOrders] = useState([]);
  const [boms, setBoms] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    woNo: `WO-${Date.now().toString().slice(-8)}`,
    bomId: "",
    productId: "",
    productName: "",
    productSku: "",
    quantity: 1,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: "Planned",
    priority: "Normal",
    assignedTo: "",
    notes: ""
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedWOs = JSON.parse(localStorage.getItem("work_orders")) || [];
    setWorkOrders(savedWOs);
    const savedBoms = JSON.parse(localStorage.getItem("boms")) || [];
    setBoms(savedBoms);
    const savedItems = JSON.parse(localStorage.getItem("items")) || [];
    setItems(savedItems);
  };

  useEffect(() => {
    localStorage.setItem("work_orders", JSON.stringify(workOrders));
  }, [workOrders]);

  const handleBomSelect = (bomId) => {
    const bom = boms.find(b => b.id == bomId);
    if (bom) {
      const product = items.find(i => i.id == bom.productId);
      setForm({
        ...form,
        bomId: bom.id,
        productId: bom.productId,
        productName: bom.productName,
        productSku: bom.productSku
      });
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!form.bomId || !form.quantity) {
      alert("Please select a BOM and enter quantity");
      return;
    }

    const woData = {
      ...form,
      id: editId || `WO${Date.now()}`,
      createdAt: new Date().toISOString(),
      createdBy: localStorage.getItem("user") || "System"
    };

    if (editId) {
      const updated = workOrders.map(w => w.id === editId ? woData : w);
      setWorkOrders(updated);
      setEditId(null);
    } else {
      setWorkOrders([woData, ...workOrders]);
    }

    resetForm();
    setShowForm(false);
    alert("Work order created successfully!");
  };

  const resetForm = () => {
    setForm({
      woNo: `WO-${Date.now().toString().slice(-8)}`,
      bomId: "",
      productId: "",
      productName: "",
      productSku: "",
      quantity: 1,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: "Planned",
      priority: "Normal",
      assignedTo: "",
      notes: ""
    });
  };

  const handleEdit = (wo) => { setForm(wo); setEditId(wo.id); setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleDelete = (id, woNo) => { if (window.confirm(`Delete work order "${woNo}"?`)) setWorkOrders(workOrders.filter(w => w.id !== id)); };
  const updateStatus = (id, newStatus) => { setWorkOrders(workOrders.map(w => w.id === id ? { ...w, status: newStatus } : w)); };

  const filteredWOs = workOrders.filter(w => {
    const matchesSearch = w.productName?.toLowerCase().includes(searchTerm.toLowerCase()) || w.woNo?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || w.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalWO = workOrders.length;
  const completedWO = workOrders.filter(w => w.status === "Completed").length;
  const inProgressWO = workOrders.filter(w => w.status === "In Progress").length;

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div><h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}><i className="fas fa-clipboard-list"></i> Work Orders</h1><p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Plan and track manufacturing work orders</p></div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}><i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Work Order'}</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}><div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-clipboard-list" style={{ fontSize: '24px', color: '#667eea' }}></i></div><div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Orders</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{totalWO}</div></div></div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}><div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#10b981' }}></i></div><div><div style={{ fontSize: '13px', color: '#64748b' }}>Completed</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{completedWO}</div></div></div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}><div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-spinner" style={{ fontSize: '24px', color: '#f59e0b' }}></i></div><div><div style={{ fontSize: '13px', color: '#64748b' }}>In Progress</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{inProgressWO}</div></div></div>
      </div>

      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px' }}><i className="fas fa-clipboard-list"></i> {editId ? 'Edit Work Order' : 'Create Work Order'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>WO No.</label><input type="text" name="woNo" value={form.woNo} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} readOnly /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Select BOM *</label><select value={form.bomId} onChange={(e) => handleBomSelect(e.target.value)} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option value="">Select BOM</option>{boms.filter(b => b.status === "Active").map(b => <option key={b.id} value={b.id}>{b.productName} (v{b.version})</option>)}</select></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Product</label><input type="text" value={form.productName} readOnly style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Quantity *</label><input type="number" name="quantity" value={form.quantity} onChange={handleChange} step="any" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Start Date</label><input type="date" name="startDate" value={form.startDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>End Date</label><input type="date" name="endDate" value={form.endDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Priority</label><select name="priority" value={form.priority} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option>Low</option><option>Normal</option><option>High</option><option>Urgent</option></select></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Status</label><select name="status" value={form.status} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option>Planned</option><option>Approved</option><option>In Progress</option><option>Completed</option><option>Cancelled</option></select></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Assigned To</label><input type="text" name="assignedTo" value={form.assignedTo} onChange={handleChange} placeholder="Production team / Operator" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div style={{ gridColumn: '1/-1' }}><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Notes</label><textarea name="notes" rows="2" value={form.notes} onChange={handleChange} placeholder="Special instructions..." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
          </div>
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}><button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}><i className="fas fa-save"></i> {editId ? 'Update Work Order' : 'Create Work Order'}</button><button onClick={() => setShowForm(false)} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>Cancel</button></div>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '16px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}><div style={{ flex: 1, position: 'relative' }}><i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i><input type="text" placeholder="Search by product or WO No..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} /></div><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }}><option value="">All Status</option><option>Planned</option><option>Approved</option><option>In Progress</option><option>Completed</option><option>Cancelled</option></select><button onClick={() => { setSearchTerm(""); setStatusFilter(""); }} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}><i className="fas fa-undo-alt"></i> Reset</button></div>

      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr style={{ background: '#f8fafc' }}><th>WO No.</th><th>Product</th><th>Quantity</th><th>Start Date</th><th>End Date</th><th>Priority</th><th>Status</th><th style={{ textAlign: 'center' }}>Actions</th></tr></thead>
          <tbody>{filteredWOs.map(wo => (<tr key={wo.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td><strong>{wo.woNo}</strong></td><td>{wo.productName}<br /><small>{wo.productSku}</small></td><td>{wo.quantity} units</td><td>{wo.startDate}</td><td>{wo.endDate}</td><td><span style={{ padding: '4px 12px', borderRadius: '40px', fontSize: '11px', background: wo.priority === 'Urgent' ? '#fee2e2' : wo.priority === 'High' ? '#fef3c7' : '#e0e7ff', color: wo.priority === 'Urgent' ? '#dc2626' : wo.priority === 'High' ? '#d97706' : '#4f46e5' }}>{wo.priority}</span></td><td><select value={wo.status} onChange={(e) => updateStatus(wo.id, e.target.value)} style={{ padding: '4px 12px', borderRadius: '40px', border: 'none', background: wo.status === 'Completed' ? '#dcfce7' : wo.status === 'In Progress' ? '#dbeafe' : '#fef3c7', cursor: 'pointer' }}><option>Planned</option><option>Approved</option><option>In Progress</option><option>Completed</option><option>Cancelled</option></select></td><td style={{ textAlign: 'center' }}><button onClick={() => handleEdit(wo)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Edit</button><button onClick={() => handleDelete(wo.id, wo.woNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Delete</button></td></tr>))}</tbody>
        </table>
      </div>
      <style>{`@keyframes slideIn { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}