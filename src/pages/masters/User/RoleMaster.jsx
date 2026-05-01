/* src/pages/masters/Role/RoleMaster.jsx - CORRECTED */
import { useState, useEffect } from "react";

export default function RoleMaster() {
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState({
    code: "",
    name: "",
    description: "",
    permissions: [],
    status: "Active"
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedPermissions, setExpandedPermissions] = useState({});

  // Complete Permission List Grouped by Module
  const permissionGroups = {
    Dashboard: [
      { id: "view_dashboard", label: "View Dashboard", module: "Dashboard" }
    ],
    Masters: [
      { id: "view_item_master", label: "View Item Master", module: "Masters" },
      { id: "create_item_master", label: "Create Item Master", module: "Masters" },
      { id: "edit_item_master", label: "Edit Item Master", module: "Masters" },
      { id: "delete_item_master", label: "Delete Item Master", module: "Masters" },
      { id: "view_customer_master", label: "View Customer Master", module: "Masters" },
      { id: "create_customer_master", label: "Create Customer Master", module: "Masters" },
      { id: "edit_customer_master", label: "Edit Customer Master", module: "Masters" },
      { id: "delete_customer_master", label: "Delete Customer Master", module: "Masters" },
      { id: "view_supplier_master", label: "View Supplier Master", module: "Masters" },
      { id: "create_supplier_master", label: "Create Supplier Master", module: "Masters" },
      { id: "edit_supplier_master", label: "Edit Supplier Master", module: "Masters" },
      { id: "delete_supplier_master", label: "Delete Supplier Master", module: "Masters" },
      { id: "view_item_group", label: "View Item Group", module: "Masters" },
      { id: "create_item_group", label: "Create Item Group", module: "Masters" },
      { id: "edit_item_group", label: "Edit Item Group", module: "Masters" },
      { id: "delete_item_group", label: "Delete Item Group", module: "Masters" },
      { id: "view_brand", label: "View Brand", module: "Masters" },
      { id: "create_brand", label: "Create Brand", module: "Masters" },
      { id: "edit_brand", label: "Edit Brand", module: "Masters" },
      { id: "delete_brand", label: "Delete Brand", module: "Masters" },
      { id: "view_warehouse", label: "View Warehouse", module: "Masters" },
      { id: "create_warehouse", label: "Create Warehouse", module: "Masters" },
      { id: "edit_warehouse", label: "Edit Warehouse", module: "Masters" },
      { id: "delete_warehouse", label: "Delete Warehouse", module: "Masters" }
    ],
    Sales: [
      { id: "view_sales_quotation", label: "View Sales Quotation", module: "Sales" },
      { id: "create_sales_quotation", label: "Create Sales Quotation", module: "Sales" },
      { id: "edit_sales_quotation", label: "Edit Sales Quotation", module: "Sales" },
      { id: "delete_sales_quotation", label: "Delete Sales Quotation", module: "Sales" },
      { id: "view_sales_order", label: "View Sales Order", module: "Sales" },
      { id: "create_sales_order", label: "Create Sales Order", module: "Sales" },
      { id: "edit_sales_order", label: "Edit Sales Order", module: "Sales" },
      { id: "delete_sales_order", label: "Delete Sales Order", module: "Sales" },
      { id: "view_sales_invoice", label: "View Sales Invoice", module: "Sales" },
      { id: "create_sales_invoice", label: "Create Sales Invoice", module: "Sales" },
      { id: "edit_sales_invoice", label: "Edit Sales Invoice", module: "Sales" },
      { id: "delete_sales_invoice", label: "Delete Sales Invoice", module: "Sales" },
      { id: "view_sales_payment", label: "View Sales Payment", module: "Sales" },
      { id: "create_sales_payment", label: "Create Sales Payment", module: "Sales" },
      { id: "edit_sales_payment", label: "Edit Sales Payment", module: "Sales" },
      { id: "delete_sales_payment", label: "Delete Sales Payment", module: "Sales" }
    ],
    Purchase: [
      { id: "view_purchase_quotation", label: "View Purchase Quotation", module: "Purchase" },
      { id: "create_purchase_quotation", label: "Create Purchase Quotation", module: "Purchase" },
      { id: "edit_purchase_quotation", label: "Edit Purchase Quotation", module: "Purchase" },
      { id: "delete_purchase_quotation", label: "Delete Purchase Quotation", module: "Purchase" },
      { id: "view_purchase_order", label: "View Purchase Order", module: "Purchase" },
      { id: "create_purchase_order", label: "Create Purchase Order", module: "Purchase" },
      { id: "edit_purchase_order", label: "Edit Purchase Order", module: "Purchase" },
      { id: "delete_purchase_order", label: "Delete Purchase Order", module: "Purchase" },
      { id: "view_purchase_invoice", label: "View Purchase Invoice", module: "Purchase" },
      { id: "create_purchase_invoice", label: "Create Purchase Invoice", module: "Purchase" },
      { id: "edit_purchase_invoice", label: "Edit Purchase Invoice", module: "Purchase" },
      { id: "delete_purchase_invoice", label: "Delete Purchase Invoice", module: "Purchase" },
      { id: "view_goods_receipt", label: "View Goods Receipt", module: "Purchase" },
      { id: "create_goods_receipt", label: "Create Goods Receipt", module: "Purchase" },
      { id: "edit_goods_receipt", label: "Edit Goods Receipt", module: "Purchase" },
      { id: "delete_goods_receipt", label: "Delete Goods Receipt", module: "Purchase" }
    ],
    Inventory: [
      { id: "view_stock", label: "View Stock", module: "Inventory" },
      { id: "create_stock_entry", label: "Create Stock Entry", module: "Inventory" },
      { id: "edit_stock_entry", label: "Edit Stock Entry", module: "Inventory" },
      { id: "delete_stock_entry", label: "Delete Stock Entry", module: "Inventory" },
      { id: "view_stock_ledger", label: "View Stock Ledger", module: "Inventory" },
      { id: "view_stock_report", label: "View Stock Report", module: "Inventory" }
    ],
    Accounting: [
      { id: "view_journal_entry", label: "View Journal Entry", module: "Accounting" },
      { id: "create_journal_entry", label: "Create Journal Entry", module: "Accounting" },
      { id: "edit_journal_entry", label: "Edit Journal Entry", module: "Accounting" },
      { id: "delete_journal_entry", label: "Delete Journal Entry", module: "Accounting" },
      { id: "view_ledger", label: "View Ledger", module: "Accounting" },
      { id: "view_trial_balance", label: "View Trial Balance", module: "Accounting" }
    ],
    Reports: [
      { id: "view_sales_report", label: "View Sales Report", module: "Reports" },
      { id: "view_purchase_report", label: "View Purchase Report", module: "Reports" },
      { id: "view_stock_report", label: "View Stock Report", module: "Reports" },
      { id: "view_financial_report", label: "View Financial Report", module: "Reports" },
      { id: "export_reports", label: "Export Reports", module: "Reports" }
    ],
    Administration: [
      { id: "manage_users", label: "Manage Users", module: "Administration" },
      { id: "manage_roles", label: "Manage Roles", module: "Administration" },
      { id: "manage_permissions", label: "Manage Permissions", module: "Administration" },
      { id: "view_audit_logs", label: "View Audit Logs", module: "Administration" },
      { id: "backup_data", label: "Backup Data", module: "Administration" },
      { id: "restore_data", label: "Restore Data", module: "Administration" }
    ]
  };

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("roles")) || [];
    if (saved.length === 0) {
      const defaultRoles = [
        {
          id: "ROL1700000000001",
          code: "ADMIN001",
          name: "Administrator",
          description: "Full system access with all permissions",
          permissions: Object.values(permissionGroups).flat().map(p => p.id),
          status: "Active",
          createdAt: new Date().toISOString(),
          isSystem: true
        },
        {
          id: "ROL1700000000002",
          code: "SALES001",
          name: "Sales Manager",
          description: "Access to sales modules only",
          permissions: permissionGroups.Sales.map(p => p.id),
          status: "Active",
          createdAt: new Date().toISOString(),
          isSystem: true
        },
        {
          id: "ROL1700000000003",
          code: "PURCHASE001",
          name: "Purchase Manager",
          description: "Access to purchase modules only",
          permissions: permissionGroups.Purchase.map(p => p.id),
          status: "Active",
          createdAt: new Date().toISOString(),
          isSystem: true
        },
        {
          id: "ROL1700000000004",
          code: "ACCOUNTS001",
          name: "Accountant",
          description: "Access to accounting and reports",
          permissions: [...permissionGroups.Accounting.map(p => p.id), ...permissionGroups.Reports.map(p => p.id)],
          status: "Active",
          createdAt: new Date().toISOString(),
          isSystem: true
        },
        {
          id: "ROL1700000000005",
          code: "INVENTORY001",
          name: "Inventory Manager",
          description: "Access to inventory and stock modules",
          permissions: permissionGroups.Inventory.map(p => p.id),
          status: "Active",
          createdAt: new Date().toISOString(),
          isSystem: true
        }
      ];
      setRoles(defaultRoles);
      localStorage.setItem("roles", JSON.stringify(defaultRoles));
    } else {
      setRoles(saved);
    }
  }, []);

  useEffect(() => {
    if (roles.length > 0) {
      localStorage.setItem("roles", JSON.stringify(roles));
    }
  }, [roles]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePermissionChange = (permissionId) => {
    const updatedPermissions = form.permissions.includes(permissionId)
      ? form.permissions.filter(p => p !== permissionId)
      : [...form.permissions, permissionId];
    setForm({ ...form, permissions: updatedPermissions });
  };

  const handleSelectAllPermissions = () => {
    const allPermissions = Object.values(permissionGroups).flat().map(p => p.id);
    setForm({ ...form, permissions: allPermissions });
  };

  const handleClearAllPermissions = () => {
    setForm({ ...form, permissions: [] });
  };

  const handleSelectModulePermissions = (moduleName) => {
    const modulePermissions = permissionGroups[moduleName].map(p => p.id);
    const currentPermissions = [...form.permissions];
    const allModuleSelected = modulePermissions.every(p => currentPermissions.includes(p));
    
    let updatedPermissions;
    if (allModuleSelected) {
      updatedPermissions = currentPermissions.filter(p => !modulePermissions.includes(p));
    } else {
      updatedPermissions = [...new Set([...currentPermissions, ...modulePermissions])];
    }
    setForm({ ...form, permissions: updatedPermissions });
  };

  const handleSubmit = () => {
    if (!form.code || !form.name) {
      alert("Please fill required fields: Code and Name");
      return;
    }

    if (editId) {
      const updated = roles.map(r => r.id === editId ? 
        { ...form, id: editId, updatedAt: new Date().toISOString() } : r
      );
      setRoles(updated);
      setEditId(null);
    } else {
      const newRole = { 
        ...form, 
        id: `ROL${Date.now()}`, 
        createdAt: new Date().toISOString(),
        isSystem: false
      };
      setRoles([newRole, ...roles]);
    }
    resetForm();
    setShowForm(false);
  };

  const resetForm = () => {
    setForm({
      code: "",
      name: "",
      description: "",
      permissions: [],
      status: "Active"
    });
  };

  const handleEdit = (role) => {
    setForm(role);
    setEditId(role.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, name, isSystem) => {
    if (isSystem) {
      alert("System roles cannot be deleted!");
      return;
    }
    if (window.confirm(`Delete role "${name}"?`)) {
      setRoles(roles.filter(r => r.id !== id));
    }
  };

  const togglePermissionGroup = (moduleName) => {
    setExpandedPermissions(prev => ({
      ...prev,
      [moduleName]: !prev[moduleName]
    }));
  };

  const filteredRoles = roles.filter(r => 
    r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalRoles = roles.length;
  const activeRoles = roles.filter(r => r.status === "Active").length;
  const systemRoles = roles.filter(r => r.isSystem === true).length;

  const isModuleFullySelected = (moduleName) => {
    const modulePermissions = permissionGroups[moduleName].map(p => p.id);
    return modulePermissions.every(p => form.permissions.includes(p));
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-shield-alt"></i> Role Master
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Manage user roles and access permissions</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Role'}
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-shield-alt" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Roles</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalRoles}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Active Roles</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{activeRoles}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-cogs" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>System Roles</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{systemRoles}</div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div style={{ background: 'white', borderRadius: '60px', padding: '8px 16px 8px 24px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <i className="fas fa-search" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
          <input type="text" placeholder="Search by role name or code..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 38px', border: '1px solid #e2e8f0', borderRadius: '40px', fontSize: '14px' }} />
        </div>
        <button onClick={() => setSearchTerm("")} style={{ background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
          <i className="fas fa-undo-alt"></i> Reset
        </button>
      </div>

      {/* Form Section */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'fadeIn 0.3s ease' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
              <i className="fas fa-shield-alt"></i> {editId ? 'Edit Role' : 'Create New Role'}
            </h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={handleSelectAllPermissions} style={{ background: '#667eea', border: 'none', padding: '6px 12px', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '12px' }}>
                Select All
              </button>
              <button type="button" onClick={handleClearAllPermissions} style={{ background: '#e2e8f0', border: 'none', padding: '6px 12px', borderRadius: '8px', color: '#475569', cursor: 'pointer', fontSize: '12px' }}>
                Clear All
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', color: '#334155' }}>Role Code *</label>
              <input type="text" name="code" value={form.code} onChange={handleChange} placeholder="e.g., ADMIN001" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} required />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', color: '#334155' }}>Role Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="e.g., Administrator" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }} required />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', color: '#334155' }}>Status</label>
              <select name="status" value={form.status} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px' }}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', color: '#334155' }}>Description</label>
              <textarea name="description" rows="2" value={form.description} onChange={handleChange} placeholder="Role description and responsibilities" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', fontFamily: 'inherit' }} />
            </div>
          </div>

          <h4 style={{ marginBottom: '16px', fontSize: '16px', fontWeight: '600', color: '#667eea', borderBottom: '2px solid #e2e8f0', paddingBottom: '8px' }}>
            <i className="fas fa-key"></i> Permissions Management
          </h4>
          
          <div style={{ border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', maxHeight: '500px', overflowY: 'auto' }}>
            {Object.entries(permissionGroups).map(([moduleName, permissions]) => (
              <div key={moduleName} style={{ marginBottom: '20px', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                <div 
                  onClick={() => togglePermissionGroup(moduleName)}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    padding: '10px',
                    background: '#f8fafc',
                    borderRadius: '10px',
                    marginBottom: '12px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <input 
                      type="checkbox" 
                      checked={isModuleFullySelected(moduleName)}
                      onChange={() => handleSelectModulePermissions(moduleName)}
                      onClick={(e) => e.stopPropagation()}
                      style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                    <span style={{ fontWeight: '600', color: '#1e293b' }}>
                      <i className={`fas fa-${expandedPermissions[moduleName] ? 'chevron-down' : 'chevron-right'}`} style={{ marginRight: '8px', fontSize: '12px', color: '#94a3b8' }}></i>
                      {moduleName}
                    </span>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>({permissions.length} permissions)</span>
                  </div>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                    {form.permissions.filter(p => permissions.some(perm => perm.id === p)).length}/{permissions.length} selected
                  </span>
                </div>
                
                {expandedPermissions[moduleName] && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '10px', paddingLeft: '30px' }}>
                    {permissions.map(permission => (
                      <label key={permission.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '6px', borderRadius: '6px', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <input 
                          type="checkbox" 
                          checked={form.permissions.includes(permission.id)}
                          onChange={() => handlePermissionChange(permission.id)}
                          style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                        <span style={{ fontSize: '13px', color: '#475569' }}>{permission.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
            <button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>
              <i className="fas fa-save"></i> {editId ? 'Update Role' : 'Save Role'}
            </button>
            <button onClick={() => setShowForm(false)} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>
              <i className="fas fa-times"></i> Cancel
            </button>
          </div>
        </div>
      )}

      {/* Roles Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Code</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Role Name</th>
              <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Description</th>
              <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Permissions</th>
              <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Actions</th>
             </tr>
          </thead>
          <tbody>
            {filteredRoles.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                  <i className="fas fa-shield-alt" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                  No roles found. Click "New Role" to get started.
                </td>
              </tr>
            ) : (
              filteredRoles.map(role => (
                <tr key={role.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#fafbff'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '16px' }}>
                    <strong style={{ color: '#1e293b' }}>{role.code}</strong>
                    {role.isSystem && <span style={{ marginLeft: '8px', fontSize: '10px', background: '#e0e7ff', color: '#4f46e5', padding: '2px 6px', borderRadius: '12px' }}>System</span>}
                  </td>
                  <td style={{ padding: '16px', fontWeight: '500', color: '#334155' }}>{role.name}</td>
                  <td style={{ padding: '16px', fontSize: '13px', color: '#64748b' }}>{role.description || '-'}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span style={{ background: '#e0e7ff', padding: '4px 8px', borderRadius: '20px', fontSize: '12px', color: '#4f46e5' }}>
                      {role.permissions?.length || 0} Permissions
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '40px', fontSize: '11px', fontWeight: '600', background: role.status === 'Active' ? '#dcfce7' : '#fee2e2', color: role.status === 'Active' ? '#15803d' : '#991b1b' }}>
                      {role.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button onClick={() => handleEdit(role)} style={{ background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }}>
                        <i className="fas fa-edit"></i> Edit
                      </button>
                      <button onClick={() => handleDelete(role.id, role.name, role.isSystem)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626', opacity: role.isSystem ? 0.5 : 1 }} disabled={role.isSystem}>
                        <i className="fas fa-trash"></i> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}