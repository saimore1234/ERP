/* src/pages/manufacturing/Operation.jsx */
import { useState, useEffect } from "react";

export default function Operation() {
  const [operations, setOperations] = useState([]);
  const [form, setForm] = useState({
    code: "",
    name: "",
    description: "",
    workCenter: "",
    setupTime: 0,
    runTime: 0,
    tearDownTime: 0,
    laborRate: 0,
    machineRate: 0,
    costPerUnit: 0,
    status: "Active"
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const workCenters = ["Assembly Line 1", "Assembly Line 2", "CNC Machine", "Packaging", "Quality Check", "Painting", "Welding", "Cutting"];

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("operations")) || [];
    setOperations(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem("operations", JSON.stringify(operations));
  }, [operations]);

  const calculateCost = () => {
    const cost = (parseFloat(form.setupTime) + parseFloat(form.runTime) + parseFloat(form.tearDownTime)) * parseFloat(form.laborRate);
    setForm({ ...form, costPerUnit: cost });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (['setupTime', 'runTime', 'tearDownTime', 'laborRate'].includes(name)) {
      setTimeout(() => calculateCost(), 0);
    }
  };

  const handleSubmit = () => {
    if (!form.code || !form.name) {
      alert("Please fill required fields: Code and Name");
      return;
    }
    if (editId) {
      const updated = operations.map(o => o.id === editId ? { ...form, id: editId, updatedAt: new Date().toISOString() } : o);
      setOperations(updated);
      setEditId(null);
    } else {
      const newOp = { ...form, id: `OP${Date.now()}`, createdAt: new Date().toISOString() };
      setOperations([newOp, ...operations]);
    }
    resetForm();
    setShowForm(false);
    alert("Operation saved successfully!");
  };

  const resetForm = () => {
    setForm({ code: "", name: "", description: "", workCenter: "", setupTime: 0, runTime: 0, tearDownTime: 0, laborRate: 0, machineRate: 0, costPerUnit: 0, status: "Active" });
  };

  const handleEdit = (op) => { setForm(op); setEditId(op.id); setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleDelete = (id, name) => { if (window.confirm(`Delete operation "${name}"?`)) setOperations(operations.filter(o => o.id !== id)); };

  const filteredOps = operations.filter(o => o.name?.toLowerCase().includes(searchTerm.toLowerCase()) || o.code?.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalOps = operations.length;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div><h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}><i className="fas fa-cogs"></i> Operations Master</h1><p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Define manufacturing operations and work centers</p></div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}><i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Operation'}</button>
      </div>

      <div style={{ background: 'white', borderRadius: '20px', padding: '20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}><div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fas fa-cogs" style={{ fontSize: '24px', color: '#667eea' }}></i></div><div><div style={{ fontSize: '13px', color: '#64748b' }}>Total Operations</div><div style={{ fontSize: '28px', fontWeight: '700' }}>{totalOps}</div></div></div>

      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px' }}><i className="fas fa-cogs"></i> {editId ? 'Edit Operation' : 'Add Operation'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Operation Code *</label><input type="text" name="code" value={form.code} onChange={handleChange} placeholder="e.g., OP001" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Operation Name *</label><input type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g., Assembly" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Work Center</label><select name="workCenter" value={form.workCenter} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option value="">Select Work Center</option>{workCenters.map(w => <option key={w}>{w}</option>)}</select></div>
            <div><label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Status</label><select name="status" value={form.status} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}><option>Active</option><option>Inactive</option></select></div>
          </div>
          <h4 style={{ marginBottom: '16px' }}>Time & Cost Settings</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div><label>Setup Time (minutes)</label><input type="number" name="setupTime" value={form.setupTime} onChange={handleChange} step="any" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Run Time (minutes)</label><input type="number" name="runTime" value={form.runTime} onChange={handleChange} step="any" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Teardown Time (minutes)</label><input type="number" name="tearDownTime" value={form.tearDownTime} onChange={handleChange} step="any" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Labor Rate (₹/hour)</label><input type="number" name="laborRate" value={form.laborRate} onChange={handleChange} step="any" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Machine Rate (₹/hour)</label><input type="number" name="machineRate" value={form.machineRate} onChange={handleChange} step="any" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
            <div><label>Cost per Unit (₹)</label><input type="number" name="costPerUnit" value={form.costPerUnit} onChange={handleChange} step="any" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} readOnly /></div>
            <div style={{ gridColumn: '1/-1' }}><label>Description</label><textarea name="description" rows="2" value={form.description} onChange={handleChange} placeholder="Operation details..." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} /></div>
          </div>
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}><button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}><i className="fas fa-save"></i> Save Operation</button><button onClick={() => setShowForm(false)} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>Cancel</button></div>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '16px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px' }}><div style={{ flex: 1, position: 'relative' }}><i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i><input type="text" placeholder="Search by code or name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} /></div><button onClick={() => setSearchTerm("")} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}><i className="fas fa-undo-alt"></i> Reset</button></div>

      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr style={{ background: '#f8fafc' }}><th style={{ padding: '16px', textAlign: 'left' }}>Code</th><th>Operation Name</th><th>Work Center</th><th style={{ textAlign: 'right' }}>Setup Time</th><th style={{ textAlign: 'right' }}>Run Time</th><th style={{ textAlign: 'right' }}>Cost/Unit</th><th>Status</th><th style={{ textAlign: 'center' }}>Actions</th></tr></thead>
          <tbody>{filteredOps.map(op => (<tr key={op.id} style={{ borderBottom: '1px solid #f1f5f9' }}><td><strong>{op.code}</strong></td><td>{op.name}</td><td>{op.workCenter || '-'}</td><td style={{ textAlign: 'right' }}>{op.setupTime} min</td><td style={{ textAlign: 'right' }}>{op.runTime} min</td><td style={{ textAlign: 'right', fontWeight: '600' }}>₹{op.costPerUnit}</td><td><span style={{ padding: '4px 12px', borderRadius: '40px', fontSize: '11px', background: op.status === 'Active' ? '#dcfce7' : '#fee2e2', color: op.status === 'Active' ? '#15803d' : '#991b1b' }}>{op.status}</span></td><td style={{ textAlign: 'center' }}><button onClick={() => handleEdit(op)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Edit</button><button onClick={() => handleDelete(op.id, op.name)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Delete</button></td></tr>))}</tbody>
        </table>
      </div>
      <style>{`@keyframes slideIn { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}