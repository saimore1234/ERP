/* src/pages/masters/Company/CompanyMaster.jsx */
import { useState, useEffect } from "react";

export default function CompanyMaster() {
  const [company, setCompany] = useState({
    code: "",
    name: "",
    legalName: "",
    email: "",
    phone: "",
    gst: "",
    pan: "",
    cin: "",
    website: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    logo: "",
    currency: "INR",
    fiscalYearStart: "2024-04-01",
    fiscalYearEnd: "2025-03-31",
    bankName: "",
    bankAccountNo: "",
    bankIfsc: "",
    signature: "",
    stamp: "",
    createdAt: ""
  });
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gstError, setGstError] = useState("");

  useEffect(() => {
    const savedCompany = JSON.parse(localStorage.getItem("company_details"));
    if (savedCompany) {
      setCompany(savedCompany);
      setEditMode(true);
    }
  }, []);

  useEffect(() => {
    if (company.name) {
      localStorage.setItem("company_details", JSON.stringify(company));
    }
  }, [company]);

  const handleChange = (e) => {
    setCompany({ ...company, [e.target.name]: e.target.value });
  };

  // GST Validation and Auto-Fetch Function
  const fetchGstDetails = async () => {
    const gstNumber = company.gst;
    
    // GST Number Validation Pattern
    const gstPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$/;
    
    if (!gstNumber) {
      setGstError("");
      return;
    }
    
    if (!gstPattern.test(gstNumber)) {
      setGstError("Invalid GST Number Format");
      return;
    }
    
    setGstError("");
    setLoading(true);
    
    // Simulate API call - In production, replace with actual GST API
    // For demo, we'll simulate fetching data
    setTimeout(() => {
      // This is mock data - In real implementation, call actual GST API
      const mockGstData = {
        "22AAAAA0000A1Z": {
          legalName: "ABC CORPORATION PVT LTD",
          tradeName: "ABC CORPORATION",
          address: "123, Business Park, Andheri East",
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400093",
          pan: "AAAAA1234A"
        },
        "27AAACA1234D1Z": {
          legalName: "XYZ ENTERPRISES PVT LTD",
          tradeName: "XYZ ENTERPRISES",
          address: "456, Commercial Complex, Pune",
          city: "Pune",
          state: "Maharashtra",
          pincode: "411001",
          pan: "BBBBB5678B"
        },
        "24AAAAA0000A1Z": {
          legalName: "TECH SOLUTIONS INDIA PVT LTD",
          tradeName: "TECH SOLUTIONS",
          address: "789, IT Park, Ahmedabad",
          city: "Ahmedabad",
          state: "Gujarat",
          pincode: "380015",
          pan: "CCCCC9012C"
        }
      };
      
      const fetchedData = mockGstData[gstNumber.toUpperCase()];
      
      if (fetchedData) {
        setCompany(prev => ({
          ...prev,
          legalName: fetchedData.legalName || prev.legalName,
          pan: fetchedData.pan || prev.pan,
          address: fetchedData.address || prev.address,
          city: fetchedData.city || prev.city,
          state: fetchedData.state || prev.state,
          pincode: fetchedData.pincode || prev.pincode,
          name: fetchedData.tradeName || prev.name
        }));
        alert("GST details fetched successfully!");
      } else {
        alert("GST details not found. Please enter manually.");
      }
      setLoading(false);
    }, 1000);
  };

  const handleSubmit = () => {
    if (!company.name || !company.email) {
      alert("Please fill required fields: Company Name and Email");
      return;
    }
    setCompany({ ...company, createdAt: new Date().toISOString() });
    alert("Company details saved successfully!");
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '14px',
    transition: 'all 0.2s',
    outline: 'none'
  };

  const labelStyle = {
    fontWeight: '600',
    display: 'block',
    marginBottom: '8px',
    color: '#334155',
    fontSize: '13px'
  };

  const sectionTitleStyle = {
    fontSize: '16px',
    fontWeight: '600',
    color: '#667eea',
    marginBottom: '20px',
    paddingBottom: '10px',
    borderBottom: '2px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
          <i className="fas fa-building" style={{ marginRight: '10px' }}></i> Company Master
        </h1>
        <p style={{ color: '#64748b', marginTop: '6px', fontSize: '14px' }}>Manage your company information, tax details, and business settings</p>
      </div>

      {/* Main Form Card */}
      <div style={{ background: 'white', borderRadius: '24px', boxShadow: '0 20px 35px -10px rgba(0,0,0,0.1)', overflow: 'hidden', border: '1px solid rgba(226,232,240,0.6)' }}>
        
        {/* Form Header */}
        <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: 'rgba(255,255,255,0.2)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="fas fa-building" style={{ fontSize: '24px', color: 'white' }}></i>
            </div>
            <div>
              <h3 style={{ margin: 0, color: 'white', fontSize: '18px', fontWeight: '600' }}>
                {editMode ? 'Edit Company Information' : 'Register New Company'}
              </h3>
              <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '13px' }}>
                {editMode ? 'Update your business details' : 'Fill in your business details to get started'}
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={{ padding: '28px' }}>
          
          {/* Basic Information Section */}
          <div style={{ marginBottom: '32px' }}>
            <div style={sectionTitleStyle}>
              <i className="fas fa-info-circle"></i>
              <span>Basic Information</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              <div>
                <label style={labelStyle}>Company Code <span style={{ color: '#ef4444' }}>*</span></label>
                <input type="text" name="code" value={company.code} onChange={handleChange} placeholder="e.g., COM001" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Company Name <span style={{ color: '#ef4444' }}>*</span></label>
                <input type="text" name="name" value={company.name} onChange={handleChange} placeholder="Display name" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Legal Name</label>
                <input type="text" name="legalName" value={company.legalName} onChange={handleChange} placeholder="Legal registered name" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Email Address <span style={{ color: '#ef4444' }}>*</span></label>
                <input type="email" name="email" value={company.email} onChange={handleChange} placeholder="company@example.com" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Phone Number</label>
                <input type="tel" name="phone" value={company.phone} onChange={handleChange} placeholder="+91 98765 43210" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Website</label>
                <input type="url" name="website" value={company.website} onChange={handleChange} placeholder="https://www.example.com" style={inputStyle} />
              </div>
            </div>
          </div>

          {/* Tax Information Section with GST Auto-fetch */}
          <div style={{ marginBottom: '32px' }}>
            <div style={sectionTitleStyle}>
              <i className="fas fa-file-invoice"></i>
              <span>Tax Information</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              <div>
                <label style={labelStyle}>GST Number</label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    name="gst" 
                    value={company.gst} 
                    onChange={handleChange} 
                    placeholder="22AAAAA0000A1Z" 
                    style={{ ...inputStyle, flex: 1, textTransform: 'uppercase' }} 
                  />
                  <button
                    type="button"
                    onClick={fetchGstDetails}
                    disabled={loading || !company.gst}
                    style={{
                      padding: '12px 20px',
                      background: 'linear-gradient(135deg, #10b981, #059669)',
                      border: 'none',
                      borderRadius: '12px',
                      color: 'white',
                      fontWeight: '600',
                      cursor: loading || !company.gst ? 'not-allowed' : 'pointer',
                      opacity: loading || !company.gst ? 0.6 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '13px',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {loading ? (
                      <><i className="fas fa-spinner fa-spin"></i> Fetching...</>
                    ) : (
                      <><i className="fas fa-download"></i> Auto Fetch</>
                    )}
                  </button>
                </div>
                {gstError && <p style={{ color: '#ef4444', fontSize: '11px', marginTop: '5px' }}>{gstError}</p>}
                <p style={{ fontSize: '11px', color: '#64748b', marginTop: '5px' }}>
                  <i className="fas fa-info-circle"></i> Enter GST number and click Auto Fetch to get company details
                </p>
              </div>
              <div>
                <label style={labelStyle}>PAN Number</label>
                <input type="text" name="pan" value={company.pan} onChange={handleChange} placeholder="AAAAA1234A" style={{ ...inputStyle, textTransform: 'uppercase' }} />
              </div>
              <div>
                <label style={labelStyle}>CIN Number</label>
                <input type="text" name="cin" value={company.cin} onChange={handleChange} placeholder="U12345MH2024PTC123456" style={{ ...inputStyle, textTransform: 'uppercase' }} />
              </div>
            </div>
          </div>

          {/* Address Information Section */}
          <div style={{ marginBottom: '32px' }}>
            <div style={sectionTitleStyle}>
              <i className="fas fa-map-marker-alt"></i>
              <span>Address Information</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={labelStyle}>Address</label>
                <textarea name="address" rows="2" value={company.address} onChange={handleChange} placeholder="Street address, building name, area" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>
              <div>
                <label style={labelStyle}>City</label>
                <input type="text" name="city" value={company.city} onChange={handleChange} placeholder="City" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>State</label>
                <input type="text" name="state" value={company.state} onChange={handleChange} placeholder="State" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Pincode</label>
                <input type="text" name="pincode" value={company.pincode} onChange={handleChange} placeholder="Postal code" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Country</label>
                <input type="text" name="country" value={company.country} onChange={handleChange} placeholder="Country" style={inputStyle} />
              </div>
            </div>
          </div>

          {/* Banking Information Section */}
          <div style={{ marginBottom: '32px' }}>
            <div style={sectionTitleStyle}>
              <i className="fas fa-university"></i>
              <span>Banking Information</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              <div>
                <label style={labelStyle}>Bank Name</label>
                <input type="text" name="bankName" value={company.bankName} onChange={handleChange} placeholder="Bank name" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Bank Account Number</label>
                <input type="text" name="bankAccountNo" value={company.bankAccountNo} onChange={handleChange} placeholder="Account number" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>IFSC Code</label>
                <input type="text" name="bankIfsc" value={company.bankIfsc} onChange={handleChange} placeholder="IFSC code" style={{ ...inputStyle, textTransform: 'uppercase' }} />
              </div>
              <div>
                <label style={labelStyle}>Currency</label>
                <select name="currency" value={company.currency} onChange={handleChange} style={inputStyle}>
                  <option>INR - Indian Rupee</option>
                  <option>USD - US Dollar</option>
                  <option>EUR - Euro</option>
                  <option>GBP - British Pound</option>
                  <option>AED - UAE Dirham</option>
                  <option>SGD - Singapore Dollar</option>
                </select>
              </div>
            </div>
          </div>

          {/* Financial Settings Section */}
          <div style={{ marginBottom: '32px' }}>
            <div style={sectionTitleStyle}>
              <i className="fas fa-chart-line"></i>
              <span>Financial Settings</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              <div>
                <label style={labelStyle}>Fiscal Year Start</label>
                <input type="date" name="fiscalYearStart" value={company.fiscalYearStart} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Fiscal Year End</label>
                <input type="date" name="fiscalYearEnd" value={company.fiscalYearEnd} onChange={handleChange} style={inputStyle} />
              </div>
            </div>
          </div>

          {/* Branding Section */}
          <div style={{ marginBottom: '32px' }}>
            <div style={sectionTitleStyle}>
              <i className="fas fa-palette"></i>
              <span>Branding & Documents</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              <div>
                <label style={labelStyle}>Company Logo URL</label>
                <input type="url" name="logo" value={company.logo} onChange={handleChange} placeholder="https://example.com/logo.png" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Digital Signature URL</label>
                <input type="url" name="signature" value={company.signature} onChange={handleChange} placeholder="https://example.com/signature.png" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Company Stamp URL</label>
                <input type="url" name="stamp" value={company.stamp} onChange={handleChange} placeholder="https://example.com/stamp.png" style={inputStyle} />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '16px', paddingTop: '20px', borderTop: '1px solid #e2e8f0', marginTop: '8px' }}>
            <button 
              type="submit" 
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                padding: '14px 36px',
                borderRadius: '40px',
                color: 'white',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 4px 15px rgba(102,126,234,0.4)',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <i className="fas fa-save"></i> Save Company Details
            </button>
            <button 
              type="button" 
              onClick={() => {
                if (window.confirm('Reset all fields? Unsaved data will be lost.')) {
                  setCompany({
                    code: "",
                    name: "",
                    legalName: "",
                    email: "",
                    phone: "",
                    gst: "",
                    pan: "",
                    cin: "",
                    website: "",
                    address: "",
                    city: "",
                    state: "",
                    pincode: "",
                    country: "India",
                    logo: "",
                    currency: "INR",
                    fiscalYearStart: "2024-04-01",
                    fiscalYearEnd: "2025-03-31",
                    bankName: "",
                    bankAccountNo: "",
                    bankIfsc: "",
                    signature: "",
                    stamp: "",
                    createdAt: ""
                  });
                }
              }}
              style={{
                background: '#f1f5f9',
                border: 'none',
                padding: '14px 36px',
                borderRadius: '40px',
                color: '#475569',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'background 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'}
              onMouseLeave={e => e.currentTarget.style.background = '#f1f5f9'}
            >
              <i className="fas fa-undo-alt"></i> Reset Form
            </button>
          </div>
        </form>
      </div>

      {/* Preview Section (Optional) */}
      {company.name && (
        <div style={{ marginTop: '28px', background: 'white', borderRadius: '20px', padding: '20px', border: '1px solid #e2e8f0' }}>
          <div style={sectionTitleStyle}>
            <i className="fas fa-eye"></i>
            <span>Company Preview</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, #667eea, #764ba2)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {company.logo ? (
                <img src={company.logo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '16px' }} />
              ) : (
                <span style={{ fontSize: '32px', color: 'white' }}>{company.name?.charAt(0) || 'C'}</span>
              )}
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>{company.name || 'Company Name'}</h3>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>{company.legalName || 'Legal Name'}</p>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '12px' }}>GST: {company.gst || 'Not provided'} | PAN: {company.pan || 'Not provided'}</p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        input:focus, select:focus, textarea:focus {
          border-color: #667eea !important;
          box-shadow: 0 0 0 3px rgba(102,126,234,0.1) !important;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}