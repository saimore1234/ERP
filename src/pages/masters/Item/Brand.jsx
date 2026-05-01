/* src/pages/masters/Brand/Brand.jsx - COMPLETE */
import { useState, useEffect } from "react";

export default function BrandMaster() {
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState({
    code: "",
    name: "",
    logo: "",
    website: "",
    email: "",
    phone: "",
    description: "",
    status: "Active"
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("brands")) || [];
    setBrands(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem("brands", JSON.stringify(brands));
  }, [brands]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!form.code || !form.name) {
      alert("Please fill required fields: Code and Name");
      return;
    }

    if (editId) {
      const updated = brands.map(b => b.id === editId ? { ...form, id: editId, updatedAt: new Date().toISOString() } : b);
      setBrands(updated);
      setEditId(null);
    } else {
      const newBrand = { ...form, id: `BR${Date.now()}`, createdAt: new Date().toISOString() };
      setBrands([newBrand, ...brands]);
    }
    resetForm();
    setShowForm(false);
  };

  const resetForm = () => {
    setForm({ code: "", name: "", logo: "", website: "", email: "", phone: "", description: "", status: "Active" });
  };

  const handleEdit = (brand) => {
    setForm(brand);
    setEditId(brand.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete brand "${name}"?`)) {
      setBrands(brands.filter(b => b.id !== id));
    }
  };

  const filteredBrands = brands.filter(b => 
    b.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalBrands = brands.length;
  const activeBrands = brands.filter(b => b.status === "Active").length;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-trademark"></i> Brand Master
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Manage product brands and manufacturers</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Brand'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-trademark" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Brands</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalBrands}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Active Brands</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{activeBrands}</div>
          </div>
        </div>
      </div>

      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>{editId ? 'Edit Brand' : 'Add New Brand'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Brand Code *</label>
              <input type="text" name="code" value={form.code} onChange={handleChange} placeholder="e.g., SAMSG001" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Brand Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g., Samsung" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Logo URL</label>
              <input type="text" name="logo" value={form.logo} onChange={handleChange} placeholder="https://..." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Website</label>
              <input type="url" name="website" value={form.website} onChange={handleChange} placeholder="https://www.example.com" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="contact@brand.com" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Phone</label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="Contact number" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Status</label>
              <select name="status" value={form.status} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Description</label>
              <textarea name="description" rows="3" value={form.description} onChange={handleChange} placeholder="Brand description" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}>Save Brand</button>
            <button onClick={() => setShowForm(false)} style={{ background: '#e2e8f0', border: 'none', padding: '12px 32px', borderRadius: '40px', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left' }}>Code</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Brand Name</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Email</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Phone</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBrands.map(b => (
              <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '16px' }}><strong>{b.code}</strong></td>
                <td style={{ padding: '16px' }}>{b.name}</td>
                <td style={{ padding: '16px' }}>{b.email || '-'}</td>
                <td style={{ padding: '16px' }}>{b.phone || '-'}</td>
                <td style={{ padding: '16px', textAlign: 'center' }}>
                  <span style={{ padding: '4px 12px', borderRadius: '40px', fontSize: '12px', background: b.status === 'Active' ? '#dcfce7' : '#fee2e2', color: b.status === 'Active' ? '#15803d' : '#991b1b' }}>
                    {b.status}
                  </span>
                </td>
                <td style={{ padding: '16px', textAlign: 'center' }}>
                  <button onClick={() => handleEdit(b)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Edit</button>
                  <button onClick={() => handleDelete(b.id, b.name)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}