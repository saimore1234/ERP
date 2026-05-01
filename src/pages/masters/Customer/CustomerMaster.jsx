/* src/pages/crm/CustomerMaster.jsx */
import { useState, useEffect } from "react";

export default function CustomerMaster() {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Form State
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
    creditLimit: "",
    paymentTerms: "Net 30",
    openingBalance: "",
    openingBalanceDate: new Date().toISOString().split('T')[0],
    status: "Active",
    remarks: "",
    website: "",
    customerSince: new Date().toISOString().split('T')[0]
  });

  // Load data from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("customers")) || [];
    setCustomers(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem("customers", JSON.stringify(customers));
  }, [customers]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.phone) {
      alert("Please fill required fields: Customer Name, Email, and Phone");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      alert("Please enter a valid email address");
      return;
    }

    if (editId) {
      const updated = customers.map(c => 
        c.id === editId ? { ...form, id: editId, updatedAt: new Date().toISOString() } : c
      );
      setCustomers(updated);
      setEditId(null);
    } else {
      const newCustomer = { 
        ...form, 
        id: `CUST${Date.now()}`, 
        createdAt: new Date().toISOString(),
        totalSales: 0,
        totalPaid: 0,
        outstanding: parseFloat(form.openingBalance) || 0
      };
      setCustomers([newCustomer, ...customers]);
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
      creditLimit: "",
      paymentTerms: "Net 30",
      openingBalance: "",
      openingBalanceDate: new Date().toISOString().split('T')[0],
      status: "Active",
      remarks: "",
      website: "",
      customerSince: new Date().toISOString().split('T')[0]
    });
  };

  const handleEdit = (customer) => {
    setForm(customer);
    setEditId(customer.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete customer "${name}"? This will remove all associated data.`)) {
      setCustomers(customers.filter(c => c.id !== id));
    }
  };

  const handleToggleStatus = (id, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "Inactive" : "Active";
    setCustomers(customers.map(c => 
      c.id === id ? { ...c, status: newStatus } : c
    ));
  };

  // Get unique cities for filter
  const cities = [...new Set(customers.map(c => c.city).filter(c => c))];

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.phone?.includes(searchTerm);
    const matchesCity = !cityFilter || c.city === cityFilter;
    const matchesStatus = !statusFilter || c.status === statusFilter;
    return matchesSearch && matchesCity && matchesStatus;
  });

  // Summary Statistics
  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(c => c.status === "Active").length;
  const totalOutstanding = customers.reduce((sum, c) => sum + (parseFloat(c.outstanding) || parseFloat(c.openingBalance) || 0), 0);
  const totalCreditLimit = customers.reduce((sum, c) => sum + (parseFloat(c.creditLimit) || 0), 0);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-users" style={{ marginRight: '10px' }}></i> Customer Master
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Manage customer information, credit limits, and payment terms</p>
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
          {showForm ? 'Close Form' : 'Add New Customer'}
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid rgba(226,232,240,0.6)', transition: 'all 0.3s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 25px -12px rgba(0,0,0,0.1)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: 'linear-gradient(135deg, #667eea20 0%, #764ba220 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-user-friends" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Total Customers</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b' }}>{totalCustomers}</div>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid rgba(226,232,240,0.6)' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: 'linear-gradient(135deg, #10b98120 0%, #05966920 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Active Customers</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b' }}>{activeCustomers}</div>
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
            <i className="fas fa-credit-card" style={{ fontSize: '24px', color: '#8b5cf6' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Total Credit Limit</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b' }}>₹{totalCreditLimit.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0', animation: 'slideIn 0.3s ease' }}>
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px 28px' }}>
            <h3 style={{ margin: 0, color: 'white', fontSize: '18px' }}>
              <i className="fas fa-user-plus"></i> {editId ? 'Edit Customer' : 'Add New Customer'}
            </h3>
            <p style={{ margin: '5px 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '13px' }}>Enter customer details below</p>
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
                    <i className="fas fa-user" style={{ marginRight: '6px', color: '#667eea' }}></i> Customer Name *
                  </label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Enter customer name" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', transition: 'all 0.2s' }} onFocus={e => e.target.style.borderColor = '#667eea'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} required />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                    <i className="fas fa-building" style={{ marginRight: '6px', color: '#667eea' }}></i> Company Name
                  </label>
                  <input type="text" name="company" value={form.company} onChange={handleChange} placeholder="Company name (optional)" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                    <i className="fas fa-envelope" style={{ marginRight: '6px', color: '#667eea' }}></i> Email Address *
                  </label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="customer@example.com" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} required />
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
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>
                    <i className="fas fa-globe" style={{ marginRight: '6px', color: '#667eea' }}></i> Website
                  </label>
                  <input type="url" name="website" value={form.website} onChange={handleChange} placeholder="https://example.com" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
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

            {/* Credit & Payment Terms */}
            <div style={{ marginBottom: '28px' }}>
              <h4 style={{ fontSize: '15px', color: '#667eea', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>
                <i className="fas fa-credit-card"></i> Credit & Payment Terms
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Credit Limit (₹)</label>
                  <input type="number" name="creditLimit" value={form.creditLimit} onChange={handleChange} placeholder="Max credit allowed" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Payment Terms</label>
                  <select name="paymentTerms" value={form.paymentTerms} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', background: 'white' }}>
                    <option>Net 15</option><option>Net 30</option><option>Net 45</option><option>Net 60</option><option>COD</option><option>Advance</option>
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
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Customer Since</label>
                  <input type="date" name="customerSince" value={form.customerSince} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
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
                <textarea name="remarks" rows="3" value={form.remarks} onChange={handleChange} placeholder="Any additional information about this customer" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', fontFamily: 'inherit' }} />
              </div>
            </div>

            {/* Form Actions */}
            <div style={{ display: 'flex', gap: '12px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
              <button type="submit" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>
                <i className="fas fa-save"></i> {editId ? 'Update Customer' : 'Save Customer'}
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

      {/* Customers Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Customer</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Contact</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>GST/PAN</th>
                <th style={{ padding: '16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Credit Limit</th>
                <th style={{ padding: '16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Outstanding</th>
                <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Status</th>
                <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                    <i className="fas fa-users-slash" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                    No customers found. Click "Add New Customer" to get started.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer, index) => (
                  <tr key={customer.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#fafbff'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ fontWeight: '600', color: '#1e293b' }}>{customer.name}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{customer.company || 'Individual'}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>{customer.city || 'No city'}, {customer.state || ''}</div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div><i className="fas fa-envelope" style={{ fontSize: '11px', color: '#94a3b8', marginRight: '6px' }}></i> {customer.email}</div>
                      <div style={{ marginTop: '4px' }}><i className="fas fa-phone" style={{ fontSize: '11px', color: '#94a3b8', marginRight: '6px' }}></i> {customer.phone}</div>
                    </td>
                    <td style={{ padding: '16px', fontSize: '12px' }}>
                      <div>GST: {customer.gst || '-'}</div>
                      <div style={{ marginTop: '4px' }}>PAN: {customer.pan || '-'}</div>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right', fontWeight: '500', color: '#8b5cf6' }}>
                      ₹{parseFloat(customer.creditLimit || 0).toLocaleString()}
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600', color: parseFloat(customer.outstanding || customer.openingBalance || 0) > (parseFloat(customer.creditLimit) * 0.8 || 999999) ? '#ef4444' : '#f59e0b' }}>
                      ₹{parseFloat(customer.outstanding || customer.openingBalance || 0).toLocaleString()}
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <button 
                        onClick={() => handleToggleStatus(customer.id, customer.status)}
                        style={{ 
                          display: 'inline-block', 
                          padding: '4px 12px', 
                          borderRadius: '40px', 
                          fontSize: '11px', 
                          fontWeight: '600',
                          border: 'none',
                          cursor: 'pointer',
                          background: customer.status === 'Active' ? '#dcfce7' : '#fee2e2',
                          color: customer.status === 'Active' ? '#15803d' : '#991b1b'
                        }}
                      >
                        {customer.status || 'Active'}
                      </button>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button onClick={() => handleEdit(customer)} style={{ background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }}>
                          <i className="fas fa-edit"></i>
                        </button>
                        <button onClick={() => handleDelete(customer.id, customer.name)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }}>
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