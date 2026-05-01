/* src/pages/stock/ItemMaster.jsx */
import { useState, useEffect } from "react";

export default function ItemMaster() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    name: "",
    sku: "",
    barcode: "",
    category: "",
    brand: "",
    unit: "Nos",
    price: "",
    cost: "",
    gstRate: "18",
    hsnCode: "",
    reorderLevel: "",
    reorderQuantity: "",
    openingStock: "",
    openingStockDate: new Date().toISOString().split('T')[0],
    location: "Main Warehouse",
    status: "Active",
    description: "",
    variants: [{ variantName: "", conversionFactor: 1, variantUnit: "", variantPrice: "" }]
  });

  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const categories = ["Electronics", "Furniture", "Clothing", "Food & Beverage", "Raw Material", "Finished Goods", "Spare Parts", "Tools", "Stationery", "Other"];
  const brands = ["Samsung", "Apple", "LG", "Sony", "Boat", "Nike", "Adidas", "Puma", "Local", "Generic", "Other"];
  const units = ["Nos", "Kg", "Gm", "Ltr", "Ml", "Meter", "Cm", "Feet", "Box", "Dozen", "Pair", "Pack"];

  // Load data from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("items")) || [];
    setItems(saved);
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("items", JSON.stringify(items));
  }, [items]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleVariantChange = (index, field, value) => {
    const updatedVariants = [...form.variants];
    updatedVariants[index][field] = value;
    setForm({ ...form, variants: updatedVariants });
  };

  const addVariant = () => {
    setForm({
      ...form,
      variants: [...form.variants, { variantName: "", conversionFactor: 1, variantUnit: "", variantPrice: "" }]
    });
  };

  const removeVariant = (index) => {
    if (form.variants.length > 1) {
      const updatedVariants = form.variants.filter((_, i) => i !== index);
      setForm({ ...form, variants: updatedVariants });
    }
  };

  const handleSubmit = () => {
    if (!form.name || !form.price || !form.sku) {
      alert("Please fill required fields: Item Name, SKU, and Price");
      return;
    }

    // Check for duplicate SKU
    if (editId === null && items.some(item => item.sku === form.sku)) {
      alert(`SKU "${form.sku}" already exists. Please use a unique SKU.`);
      return;
    }

    const newItem = {
      ...form,
      id: editId !== null ? editId : Date.now(),
      createdAt: editId !== null ? items.find(i => i.id === editId)?.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      totalStockValue: (parseFloat(form.openingStock) || 0) * (parseFloat(form.cost) || 0)
    };

    if (editId !== null) {
      const updated = items.map(item => item.id === editId ? newItem : item);
      setItems(updated);
      setEditId(null);
    } else {
      setItems([newItem, ...items]);
    }

    resetForm();
    setShowForm(false);
  };

  const resetForm = () => {
    setForm({
      name: "",
      sku: "",
      barcode: "",
      category: "",
      brand: "",
      unit: "Nos",
      price: "",
      cost: "",
      gstRate: "18",
      hsnCode: "",
      reorderLevel: "",
      reorderQuantity: "",
      openingStock: "",
      openingStockDate: new Date().toISOString().split('T')[0],
      location: "Main Warehouse",
      status: "Active",
      description: "",
      variants: [{ variantName: "", conversionFactor: 1, variantUnit: "", variantPrice: "" }]
    });
  };

  const handleEdit = (item) => {
    setForm(item);
    setEditId(item.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const handleDuplicate = (item) => {
    const duplicatedItem = {
      ...item,
      name: `${item.name} (Copy)`,
      sku: `${item.sku}_COPY_${Date.now()}`,
      id: Date.now(),
      createdAt: new Date().toISOString()
    };
    setItems([duplicatedItem, ...items]);
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.hsnCode?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Summary stats
  const totalItems = items.length;
  const totalStockValue = items.reduce((sum, item) => sum + ((parseFloat(item.cost) || 0) * (parseFloat(item.openingStock) || 0)), 0);
  const lowStockItems = items.filter(item => (parseFloat(item.openingStock) || 0) <= (parseFloat(item.reorderLevel) || 0)).length;

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-boxes" style={{ marginRight: '10px' }}></i> Item Master
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Manage your products, inventory, and variants</p>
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
          <i className={`fas ${showForm ? 'fa-times' : 'fa-plus'}`}></i> 
          {showForm ? 'Close Form' : 'Add New Item'}
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', transition: 'all 0.3s' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: 'linear-gradient(135deg, #667eea20 0%, #764ba220 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-boxes" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Total Items</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b' }}>{totalItems}</div>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: 'linear-gradient(135deg, #10b98120 0%, #05966920 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-rupee-sign" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Inventory Value</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#1e293b' }}>₹{totalStockValue.toLocaleString()}</div>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: 'linear-gradient(135deg, #f59e0b20 0%, #d9770620 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-exclamation-triangle" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Low Stock Items</div>
            <div style={{ fontSize: '28px', fontWeight: '700', color: lowStockItems > 0 ? '#f59e0b' : '#10b981' }}>{lowStockItems}</div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px 28px' }}>
            <h3 style={{ margin: 0, color: 'white', fontSize: '18px' }}>
              <i className="fas fa-box"></i> {editId ? 'Edit Item' : 'Add New Item'}
            </h3>
            <p style={{ margin: '5px 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '13px' }}>Enter product details below</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={{ padding: '28px' }}>
            {/* Basic Information */}
            <div style={{ marginBottom: '28px' }}>
              <h4 style={{ fontSize: '15px', color: '#667eea', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>
                <i className="fas fa-info-circle"></i> Basic Information
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Item Name *</label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Enter product name" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} required />
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>SKU *</label>
                  <input type="text" name="sku" value={form.sku} onChange={handleChange} placeholder="Unique product code" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} required disabled={editId !== null} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Barcode</label>
                  <input type="text" name="barcode" value={form.barcode} onChange={handleChange} placeholder="Optional" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Category</label>
                  <select name="category" value={form.category} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', background: 'white' }}>
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Brand</label>
                  <select name="brand" value={form.brand} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', background: 'white' }}>
                    <option value="">Select Brand</option>
                    {brands.map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Base Unit</label>
                  <select name="unit" value={form.unit} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', background: 'white' }}>
                    {units.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>HSN/SAC Code</label>
                  <input type="text" name="hsnCode" value={form.hsnCode} onChange={handleChange} placeholder="e.g., 84713000" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>GST Rate (%)</label>
                  <select name="gstRate" value={form.gstRate} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }}>
                    <option value="0">0%</option><option value="5">5%</option><option value="12">12%</option><option value="18">18%</option><option value="28">28%</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Pricing & Stock */}
            <div style={{ marginBottom: '28px' }}>
              <h4 style={{ fontSize: '15px', color: '#667eea', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>
                <i className="fas fa-tags"></i> Pricing & Inventory
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Selling Price (₹) *</label>
                  <input type="number" name="price" value={form.price} onChange={handleChange} step="0.01" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} required />
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Cost Price (₹)</label>
                  <input type="number" name="cost" value={form.cost} onChange={handleChange} step="0.01" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Opening Stock</label>
                  <input type="number" name="openingStock" value={form.openingStock} onChange={handleChange} step="any" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Reorder Level</label>
                  <input type="number" name="reorderLevel" value={form.reorderLevel} onChange={handleChange} step="any" placeholder="Alert when stock below" style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Warehouse Location</label>
                  <input type="text" name="location" value={form.location} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Status</label>
                  <select name="status" value={form.status} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }}>
                    <option>Active</option><option>Inactive</option><option>Discontinued</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Variants */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h4 style={{ fontSize: '15px', color: '#667eea', margin: 0 }}><i className="fas fa-code-branch"></i> Variants & Unit Conversion</h4>
                <button type="button" onClick={addVariant} style={{ background: '#8b5cf6', border: 'none', padding: '6px 12px', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '12px' }}>+ Add Variant</button>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '10px', textAlign: 'left', fontSize: '12px' }}>Variant Name</th>
                      <th style={{ padding: '10px', textAlign: 'left', fontSize: '12px' }}>Conversion Factor</th>
                      <th style={{ padding: '10px', textAlign: 'left', fontSize: '12px' }}>Unit</th>
                      <th style={{ padding: '10px', textAlign: 'left', fontSize: '12px' }}>Price</th>
                      <th style={{ padding: '10px', textAlign: 'center', fontSize: '12px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {form.variants.map((variant, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px' }}><input type="text" value={variant.variantName} onChange={(e) => handleVariantChange(idx, 'variantName', e.target.value)} placeholder="e.g., Pack of 6" style={{ width: '100%', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '12px' }} /></td>
                        <td style={{ padding: '8px' }}><input type="number" step="any" value={variant.conversionFactor} onChange={(e) => handleVariantChange(idx, 'conversionFactor', parseFloat(e.target.value) || 1)} style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '12px' }} /></td>
                        <td style={{ padding: '8px' }}><input type="text" value={variant.variantUnit} onChange={(e) => handleVariantChange(idx, 'variantUnit', e.target.value)} placeholder="Unit" style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '12px' }} /></td>
                        <td style={{ padding: '8px' }}><input type="number" step="0.01" value={variant.variantPrice} onChange={(e) => handleVariantChange(idx, 'variantPrice', e.target.value)} placeholder="Optional" style={{ width: '100px', padding: '8px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '12px' }} /></td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>{form.variants.length > 1 && <button type="button" onClick={() => removeVariant(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}>🗑️</button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: '#334155' }}>Description</label>
              <textarea name="description" rows="3" value={form.description} onChange={handleChange} placeholder="Product description, specifications..." style={{ width: '100%', padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', fontFamily: 'inherit' }} />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
              <button type="submit" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>
                <i className="fas fa-save"></i> {editId ? 'Update Item' : 'Save Item'}
              </button>
              <button type="button" onClick={() => { resetForm(); setEditId(null); setShowForm(false); }} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>
                <i className="fas fa-times"></i> Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search Bar */}
      <div style={{ background: 'white', borderRadius: '60px', padding: '8px 16px 8px 24px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', gap: '12px', flex: 1, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <i className="fas fa-search" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
            <input type="text" placeholder="Search by name, SKU, or HSN..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 38px', border: '1px solid #e2e8f0', borderRadius: '40px', fontSize: '14px' }} />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={{ padding: '10px 20px', borderRadius: '40px', border: '1px solid #e2e8f0', background: 'white', fontSize: '14px' }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <button onClick={() => { setSearchTerm(""); setCategoryFilter(""); }} style={{ background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
          <i className="fas fa-undo-alt"></i> Reset
        </button>
      </div>

      {/* Items Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Item</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>SKU</th>
                <th style={{ padding: '16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Price</th>
                <th style={{ padding: '16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Stock</th>
                <th style={{ padding: '16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Value</th>
                <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Status</th>
                <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                    <i className="fas fa-box-open" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                    No items found. Click "Add New Item" to get started.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#fafbff'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ fontWeight: '600', color: '#1e293b' }}>{item.name}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{item.category || 'Uncategorized'} • {item.brand || 'No brand'}</div>
                    </td>
                    <td style={{ padding: '16px', color: '#64748b', fontFamily: 'monospace', fontSize: '13px' }}>{item.sku}</td>
                    <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600', color: '#10b981' }}>₹{parseFloat(item.price).toLocaleString()}</td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <span style={{ fontWeight: '500' }}>{parseFloat(item.openingStock || 0).toLocaleString()}</span> <span style={{ fontSize: '11px', color: '#94a3b8' }}>{item.unit}</span>
                      {parseFloat(item.openingStock || 0) <= parseFloat(item.reorderLevel || 0) && item.reorderLevel && (
                        <div style={{ fontSize: '10px', color: '#f59e0b', marginTop: '4px' }}>⚠️ Low stock</div>
                      )}
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right', color: '#475569' }}>₹{((parseFloat(item.cost) || 0) * (parseFloat(item.openingStock) || 0)).toLocaleString()}</td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '40px', fontSize: '11px', fontWeight: '600', background: item.status === 'Active' ? '#dcfce7' : '#fee2e2', color: item.status === 'Active' ? '#15803d' : '#991b1b' }}>
                        {item.status || 'Active'}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button onClick={() => handleEdit(item)} style={{ background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }}>
                          <i className="fas fa-edit"></i>
                        </button>
                        <button onClick={() => handleDuplicate(item)} style={{ background: '#e0e7ff', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#4f46e5' }}>
                          <i className="fas fa-copy"></i>
                        </button>
                        <button onClick={() => handleDelete(item.id, item.name)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }}>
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
    </div>
  );
}