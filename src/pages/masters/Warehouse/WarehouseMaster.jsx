/* src/pages/masters/Warehouse/WarehouseMaster.jsx */
import { useState, useEffect } from "react";

export default function WarehouseMaster() {
  const [warehouses, setWarehouses] = useState([]);
  const [form, setForm] = useState({
    code: "",
    name: "",
    type: "Main",
    address: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    manager: "",
    phone: "",
    email: "",
    capacity: "",
    status: "Active",
    isDefault: false
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("warehouses")) || [];
    setWarehouses(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem("warehouses", JSON.stringify(warehouses));
  }, [warehouses]);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  };

  const handleSubmit = () => {
    if (!form.code || !form.name) {
      alert("Please fill required fields: Code and Name");
      return;
    }

    if (editId) {
      const updated = warehouses.map(w => w.id === editId ? 
        { ...form, id: editId, updatedAt: new Date().toISOString() } : w
      );
      setWarehouses(updated);
      setEditId(null);
    } else {
      const newWarehouse = { 
        ...form, 
        id: `WH${Date.now()}`, 
        createdAt: new Date().toISOString() 
      };
      setWarehouses([newWarehouse, ...warehouses]);
    }
    resetForm();
    setShowForm(false);
  };

  const resetForm = () => {
    setForm({
      code: "",
      name: "",
      type: "Main",
      address: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
      manager: "",
      phone: "",
      email: "",
      capacity: "",
      status: "Active",
      isDefault: false
    });
  };

  const handleEdit = (warehouse) => {
    setForm(warehouse);
    setEditId(warehouse.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete warehouse "${name}"?`)) {
      setWarehouses(warehouses.filter(w => w.id !== id));
    }
  };

  const setAsDefault = (id) => {
    setWarehouses(warehouses.map(w => ({ ...w, isDefault: w.id === id })));
    alert("Default warehouse updated successfully!");
  };

  const filteredWarehouses = warehouses.filter(w => 
    w.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalWarehouses = warehouses.length;
  const activeWarehouses = warehouses.filter(w => w.status === "Active").length;
  const defaultWarehouse = warehouses.find(w => w.isDefault === true);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-warehouse"></i> Warehouse Master
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Manage storage locations and warehouse facilities</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Warehouse'}
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-warehouse" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Warehouses</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalWarehouses}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Active Warehouses</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{activeWarehouses}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-star" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Default Warehouse</div>
            <div style={{ fontSize: '18px', fontWeight: '700' }}>{defaultWarehouse?.name || 'Not Set'}</div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div style={{ background: 'white', borderRadius: '60px', padding: '8px 16px 8px 24px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <i className="fas fa-search" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
          <input type="text" placeholder="Search by name, code, or city..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 38px', border: '1px solid #e2e8f0', borderRadius: '40px', fontSize: '14px' }} />
        </div>
        <button onClick={() => setSearchTerm("")} style={{ background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
          <i className="fas fa-undo-alt"></i> Reset
        </button>
      </div>

      {/* Form Section */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>
            <i className="fas fa-warehouse"></i> {editId ? 'Edit Warehouse' : 'Add New Warehouse'}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Warehouse Code *</label>
              <input type="text" name="code" value={form.code} onChange={handleChange} placeholder="e.g., WH001" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Warehouse Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g., Main Warehouse" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Warehouse Type</label>
              <select name="type" value={form.type} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                <option>Main</option><option>Branch</option><option>Godown</option><option>Cold Storage</option><option>Distribution Center</option>
              </select>
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Manager Name</label>
              <input type="text" name="manager" value={form.manager} onChange={handleChange} placeholder="Warehouse manager" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Phone Number</label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="Contact number" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="warehouse@company.com" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Storage Capacity</label>
              <input type="text" name="capacity" value={form.capacity} onChange={handleChange} placeholder="e.g., 10000 sq ft" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Address</label>
              <textarea name="address" rows="2" value={form.address} onChange={handleChange} placeholder="Street address" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>City</label>
              <input type="text" name="city" value={form.city} onChange={handleChange} placeholder="City" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>State</label>
              <input type="text" name="state" value={form.state} onChange={handleChange} placeholder="State" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Pincode</label>
              <input type="text" name="pincode" value={form.pincode} onChange={handleChange} placeholder="Postal code" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Country</label>
              <input type="text" name="country" value={form.country} onChange={handleChange} placeholder="Country" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Status</label>
              <select name="status" value={form.status} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                <option>Active</option><option>Inactive</option><option>Under Maintenance</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Set as Default</label>
              <input type="checkbox" name="isDefault" checked={form.isDefault} onChange={handleChange} style={{ width: '20px', height: '20px', marginTop: '8px' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
              <i className="fas fa-save"></i> {editId ? 'Update Warehouse' : 'Save Warehouse'}
            </button>
            <button onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', border: 'none', padding: '12px 32px', borderRadius: '40px', cursor: 'pointer' }}>
              <i className="fas fa-times"></i> Cancel
            </button>
          </div>
        </div>
      )}

      {/* Warehouses Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left' }}>Code</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Warehouse Name</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Type</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Location</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Manager</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Default</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredWarehouses.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                  <i className="fas fa-warehouse" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                  No warehouses found. Click "New Warehouse" to get started.
                </td>
               </tr>
            ) : (
              filteredWarehouses.map(w => (
                <tr key={w.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#fafbff'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '16px' }}><strong>{w.code}</strong></td>
                  <td style={{ padding: '16px', fontWeight: '500' }}>{w.name}</td>
                  <td style={{ padding: '16px' }}>{w.type}</td>
                  <td style={{ padding: '16px' }}>
                    {w.city}, {w.state}<br />
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>{w.country}</span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    {w.manager && <div><i className="fas fa-user"></i> {w.manager}</div>}
                    {w.phone && <div style={{ fontSize: '12px', color: '#64748b' }}><i className="fas fa-phone"></i> {w.phone}</div>}
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span style={{ padding: '4px 12px', borderRadius: '40px', fontSize: '12px', fontWeight: '500', background: w.status === 'Active' ? '#dcfce7' : w.status === 'Inactive' ? '#fee2e2' : '#fef3c7', color: w.status === 'Active' ? '#15803d' : w.status === 'Inactive' ? '#991b1b' : '#d97706' }}>
                      {w.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    {w.isDefault ? (
                      <span style={{ background: '#fef3c7', padding: '4px 8px', borderRadius: '20px', fontSize: '11px', color: '#d97706' }}>
                        <i className="fas fa-star"></i> Default
                      </span>
                    ) : (
                      <button onClick={() => setAsDefault(w.id)} style={{ background: 'none', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '20px', fontSize: '11px', cursor: 'pointer', color: '#475569' }}>
                        Set Default
                      </button>
                    )}
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <button onClick={() => handleEdit(w)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }}>
                      <i className="fas fa-edit"></i> Edit
                    </button>
                    <button onClick={() => handleDelete(w.id, w.name)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }}>
                      <i className="fas fa-trash"></i> Delete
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