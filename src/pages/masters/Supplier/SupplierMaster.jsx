/* src/pages/crm/SupplierMaster.jsx */
import { useState, useEffect } from "react";

export default function SupplierMaster() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    alternatePhone: "",
    gst: "",
    pan: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    creditPeriod: "30 days",
    openingBalance: "",
    openingBalanceDate: new Date().toISOString().split('T')[0],
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    status: "Active",
    remarks: ""
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Load data from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("suppliers")) || [];
    setSuppliers(saved);
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("suppliers", JSON.stringify(suppliers));
  }, [suppliers]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.phone) {
      alert("Please fill required fields: Supplier Name, Email, and Phone");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      alert("Please enter a valid email address");
      return;
    }

    if (editId) {
      const updated = suppliers.map(s => 
        s.id === editId ? { ...form, id: editId, updatedAt: new Date().toISOString() } : s
      );
      setSuppliers(updated);
      setEditId(null);
    } else {
      const newSupplier = { 
        ...form, 
        id: `SUP${Date.now()}`, 
        createdAt: new Date().toISOString(),
        totalPurchases: 0,
        totalPaid: 0,
        outstanding: parseFloat(form.openingBalance) || 0
      };
      setSuppliers([newSupplier, ...suppliers]);
    }
    resetForm();
    setShowForm(false);
  };

  const resetForm = () => {
    setForm({
      name: "",
      company: "",
      email: "",
      phone: "",
      alternatePhone: "",
      gst: "",
      pan: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
      creditPeriod: "30 days",
      openingBalance: "",
      openingBalanceDate: new Date().toISOString().split('T')[0],
      bankName: "",
      accountNumber: "",
      ifscCode: "",
      status: "Active",
      remarks: ""
    });
  };

  const handleEdit = (supplier) => {
    setForm(supplier);
    setEditId(supplier.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete supplier "${name}"? This will remove all associated data.`)) {
      setSuppliers(suppliers.filter(s => s.id !== id));
    }
  };

  const handleToggleStatus = (id, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "Inactive" : "Active";
    setSuppliers(suppliers.map(s => 
      s.id === id ? { ...s, status: newStatus } : s
    ));
  };

  // Get unique cities for filter
  const cities = [...new Set(suppliers.map(s => s.city).filter(c => c))];

  const filteredSuppliers = suppliers.filter(s => {
    const matchesSearch = s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.phone?.includes(searchTerm);
    const matchesCity = !cityFilter || s.city === cityFilter;
    const matchesStatus = !statusFilter || s.status === statusFilter;
    return matchesSearch && matchesCity && matchesStatus;
  });

  // Summary Statistics
  const totalSuppliers = suppliers.length;
  const activeSuppliers = suppliers.filter(s => s.status === "Active").length;
  const totalOutstanding = suppliers.reduce((sum, s) => sum + (parseFloat(s.outstanding) || parseFloat(s.openingBalance) || 0), 0);
  const totalPurchases = suppliers.reduce((sum, s) => sum + (s.totalPurchases || 0), 0);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-truck" style={{ marginRight: '10px' }}></i> Supplier Master
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Manage supplier information, credit terms, and banking details</p>
        </div>
        <button 
          onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} 
          style={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
            border: 'none', 
            padding: '12px 24px', 
            borderRadius: '12px', 
            color: 'white', 
            fontWeight: '600', 
            cursor: 'pointer', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            boxShadow: '0 4px 15px rgba(102,126,234,0.4)',
            transition: 'transform 0.2s'
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <i className={`fas ${showForm ? 'fa-times' : 'fa-user-plus'}`}></i> 
          {showForm ? 'Close Form' : 'Add New Supplier'}
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid rgba(226,232,240,0.6)', transition: 'all 0.3s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 25px -12px rgba(0,0,0,0.1)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: 'linear-gradient(135deg, #667eea20 0%, #764ba220 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-truck" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Total Suppliers</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b' }}>{totalSuppliers}</div>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid rgba(226,232,240,0.6)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: 'linear-gradient(135deg, #10b98120 0%, #05966920 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Active Suppliers</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b' }}>{activeSuppliers}</div>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid rgba(226,232,240,0.6)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: 'linear-gradient(135deg, #f59e0b20 0%, #d9770620 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-rupee-sign" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Total Outstanding</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#f59e0b' }}>₹{totalOutstanding.toLocaleString()}</div>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid rgba(226,232,240,0.6)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: 'linear-gradient(135deg, #8b5cf620 0%, #7c3aed20 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-chart-line" style={{ fontSize: '24px', color: '#8b5cf6' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Total Purchases</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b' }}>₹{totalPurchases.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0', animation: 'slideIn 0.3s ease' }}>
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px 28px' }}>
            <h3 style={{ margin: 0, color: 'white', fontSize: '18px' }}>
              <i className="fas fa-user-plus"></i> {editId ? 'Edit Supplier' : 'Add New Supplier'}
            </h3>
            <p style={{ margin: '5px 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '13px' }}>Enter supplier details below</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={{ padding: '28px' }}>
            {/* Basic Information */}
            <div style={{ marginBottom: '28px' }}>
              <h4 style={{ fontSize: '15px', color: '#667eea', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>
                <i className="fas fa-info-circle"></i> Basic Information
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                    <i className="fas fa-user" style={{ marginRight: '6px', color: '#667eea' }}></i> Supplier Name *
                  </label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Enter supplier name" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', transition: 'all 0.2s' }} onFocus={e => e.target.style.borderColor = '#667eea'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} required />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                    <i className="fas fa-building" style={{ marginRight: '6px', color: '#667eea' }}></i> Company Name
                  </label>
                  <input type="text" name="company" value={form.company} onChange={handleChange} placeholder="Company name" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                    <i className="fas fa-envelope" style={{ marginRight: '6px', color: '#667eea' }}></i> Email Address *
                  </label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="supplier@example.com" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} required />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                    <i className="fas fa-phone" style={{ marginRight: '6px', color: '#667eea' }}></i> Phone Number *
                  </label>
                  <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="Mobile number" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} required />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                    <i className="fas fa-phone-alt" style={{ marginRight: '6px', color: '#667eea' }}></i> Alternate Phone
                  </label>
                  <input type="tel" name="alternatePhone" value={form.alternatePhone} onChange={handleChange} placeholder="Alternate contact" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
              </div>
            </div>

            {/* Tax Information */}
            <div style={{ marginBottom: '28px' }}>
              <h4 style={{ fontSize: '15px', color: '#667eea', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>
                <i className="fas fa-file-invoice"></i> Tax Information
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                    <i className="fas fa-percent" style={{ marginRight: '6px', color: '#667eea' }}></i> GST Number
                  </label>
                  <input type="text" name="gst" value={form.gst} onChange={handleChange} placeholder="22AAAAA0000A1Z" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', textTransform: 'uppercase' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                    <i className="fas fa-id-card" style={{ marginRight: '6px', color: '#667eea' }}></i> PAN Number
                  </label>
                  <input type="text" name="pan" value={form.pan} onChange={handleChange} placeholder="AAAAA1234A" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', textTransform: 'uppercase' }} />
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div style={{ marginBottom: '28px' }}>
              <h4 style={{ fontSize: '15px', color: '#667eea', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>
                <i className="fas fa-map-marker-alt"></i> Address Information
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Address</label>
                  <textarea name="address" rows="2" value={form.address} onChange={handleChange} placeholder="Street address" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', fontFamily: 'inherit' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>City</label>
                  <input type="text" name="city" value={form.city} onChange={handleChange} placeholder="City" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>State</label>
                  <input type="text" name="state" value={form.state} onChange={handleChange} placeholder="State" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Pincode</label>
                  <input type="text" name="pincode" value={form.pincode} onChange={handleChange} placeholder="Postal code" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Country</label>
                  <input type="text" name="country" value={form.country} onChange={handleChange} placeholder="Country" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
              </div>
            </div>

            {/* Banking Details */}
            <div style={{ marginBottom: '28px' }}>
              <h4 style={{ fontSize: '15px', color: '#667eea', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>
                <i className="fas fa-university"></i> Banking Details
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Bank Name</label>
                  <input type="text" name="bankName" value={form.bankName} onChange={handleChange} placeholder="Bank name" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Account Number</label>
                  <input type="text" name="accountNumber" value={form.accountNumber} onChange={handleChange} placeholder="Account number" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>IFSC Code</label>
                  <input type="text" name="ifscCode" value={form.ifscCode} onChange={handleChange} placeholder="IFSC code" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', textTransform: 'uppercase' }} />
                </div>
              </div>
            </div>

            {/* Credit & Payment Terms */}
            <div style={{ marginBottom: '28px' }}>
              <h4 style={{ fontSize: '15px', color: '#667eea', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>
                <i className="fas fa-credit-card"></i> Credit & Payment Terms
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Credit Period</label>
                  <select name="creditPeriod" value={form.creditPeriod} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', background: 'white' }}>
                    <option>7 days</option><option>15 days</option><option>30 days</option><option>45 days</option><option>60 days</option><option>COD</option><option>Advance</option>
                  </select>
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Opening Balance (₹)</label>
                  <input type="number" name="openingBalance" value={form.openingBalance} onChange={handleChange} placeholder="Initial balance" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Opening Balance Date</label>
                  <input type="date" name="openingBalanceDate" value={form.openingBalanceDate} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Status</label>
                  <select name="status" value={form.status} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', background: 'white' }}>
                    <option>Active</option><option>Inactive</option><option>Blocked</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Remarks */}
            <div style={{ marginBottom: '24px' }}>
              <div className="form-group">
                <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                  <i className="fas fa-comment"></i> Remarks / Notes
                </label>
                <textarea name="remarks" rows="3" value={form.remarks} onChange={handleChange} placeholder="Any additional information about this supplier" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', fontFamily: 'inherit' }} />
              </div>
            </div>

            {/* Form Actions */}
            <div style={{ display: 'flex', gap: '12px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
              <button type="submit" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>
                <i className="fas fa-save"></i> {editId ? 'Update Supplier' : 'Save Supplier'}
              </button>
              <button type="button" onClick={() => { resetForm(); setEditId(null); setShowForm(false); }} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>
                <i className="fas fa-times"></i> Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div style={{ background: 'white', borderRadius: '60px', padding: '8px 16px 8px 24px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', gap: '12px', flex: 1, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <i className="fas fa-search" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
            <input type="text" placeholder="Search by name, email, company, or phone..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 38px', border: '1px solid #e2e8f0', borderRadius: '40px', fontSize: '14px' }} />
          </div>
          <select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} style={{ padding: '10px 20px', borderRadius: '40px', border: '1px solid #e2e8f0', background: 'white', fontSize: '14px' }}>
            <option value="">All Cities</option>
            {cities.map(city => <option key={city}>{city}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '10px 20px', borderRadius: '40px', border: '1px solid #e2e8f0', background: 'white', fontSize: '14px' }}>
            <option value="">All Status</option>
            <option>Active</option><option>Inactive</option><option>Blocked</option>
          </select>
        </div>
        <div>
          <button onClick={() => { setSearchTerm(""); setCityFilter(""); setStatusFilter(""); }} style={{ background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
            <i className="fas fa-undo-alt"></i> Reset
          </button>
        </div>
      </div>

      {/* Suppliers Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Supplier</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Contact</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>GST/PAN</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Credit Period</th>
                <th style={{ padding: '16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Outstanding</th>
                <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Status</th>
                <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                    <i className="fas fa-truck" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                    No suppliers found. Click "Add New Supplier" to get started.
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#fafbff'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ fontWeight: '600', color: '#1e293b' }}>{supplier.name}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{supplier.company || 'Individual'}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>{supplier.city || 'No city'}, {supplier.state || ''}</div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div><i className="fas fa-envelope" style={{ fontSize: '11px', color: '#94a3b8', marginRight: '6px' }}></i> {supplier.email}</div>
                      <div style={{ marginTop: '4px' }}><i className="fas fa-phone" style={{ fontSize: '11px', color: '#94a3b8', marginRight: '6px' }}></i> {supplier.phone}</div>
                    </td>
                    <td style={{ padding: '16px', fontSize: '12px' }}>
                      <div>GST: {supplier.gst || '-'}</div>
                      <div style={{ marginTop: '4px' }}>PAN: {supplier.pan || '-'}</div>
                    </td>
                    <td style={{ padding: '16px', fontSize: '13px', fontWeight: '500' }}>
                      {supplier.creditPeriod || '30 days'}
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600', color: '#f59e0b' }}>
                      ₹{parseFloat(supplier.outstanding || supplier.openingBalance || 0).toLocaleString()}
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <button 
                        onClick={() => handleToggleStatus(supplier.id, supplier.status)}
                        style={{ 
                          display: 'inline-block', 
                          padding: '4px 12px', 
                          borderRadius: '40px', 
                          fontSize: '11px', 
                          fontWeight: '600',
                          border: 'none',
                          cursor: 'pointer',
                          background: supplier.status === 'Active' ? '#dcfce7' : '#fee2e2',
                          color: supplier.status === 'Active' ? '#15803d' : '#991b1b'
                        }}
                      >
                        {supplier.status || 'Active'}
                      </button>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button onClick={() => handleEdit(supplier)} style={{ background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }}>
                          <i className="fas fa-edit"></i>
                        </button>
                        <button onClick={() => handleDelete(supplier.id, supplier.name)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }}>
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
          outline: none;
          border-color: #667eea !important;
          box-shadow: 0 0 0 3px rgba(102,126,234,0.1);
        }
      `}</style>
    </div>
  );
}