/* src/pages/masters/User/UserMaster.jsx */
import { useState, useEffect } from "react";

export default function UserMaster() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState({
    code: "",
    name: "",
    email: "",
    phone: "",
    role: "User",
    department: "",
    designation: "",
    joinDate: new Date().toISOString().split('T')[0],
    username: "",
    password: "",
    confirmPassword: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    profileImage: "",
    status: "Active",
    emailVerified: false,
    phoneVerified: false,
    lastLogin: null,
    permissions: []
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedUsers = JSON.parse(localStorage.getItem("users_master")) || [];
    setUsers(savedUsers);
    
    const savedRoles = JSON.parse(localStorage.getItem("roles")) || [];
    setRoles(savedRoles);
  };

  useEffect(() => {
    localStorage.setItem("users_master", JSON.stringify(users));
  }, [users]);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  };

  const handleSubmit = () => {
    if (!form.code || !form.name || !form.email || !form.username || !form.password) {
      alert("Please fill required fields: Code, Name, Email, Username, and Password");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      alert("Please enter a valid email address");
      return;
    }

    if (form.password !== form.confirmPassword) {
      alert("Password and Confirm Password do not match");
      return;
    }

    if (form.password.length < 6) {
      alert("Password must be at least 6 characters long");
      return;
    }

    // Check for duplicate username/email
    const existingUser = users.find(u => 
      (u.username === form.username || u.email === form.email) && u.id !== editId
    );
    if (existingUser) {
      alert("Username or Email already exists");
      return;
    }

    const userData = {
      ...form,
      id: editId || `USR${Date.now()}`,
      password: form.password,
      createdAt: editId ? users.find(u => u.id === editId)?.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: localStorage.getItem("user") || "System"
    };
    
    delete userData.confirmPassword;

    if (editId) {
      const updated = users.map(u => u.id === editId ? userData : u);
      setUsers(updated);
      setEditId(null);
    } else {
      setUsers([userData, ...users]);
    }
    
    resetForm();
    setShowForm(false);
    alert(editId ? "User updated successfully!" : "User created successfully!");
  };

  const resetForm = () => {
    setForm({
      code: "",
      name: "",
      email: "",
      phone: "",
      role: "User",
      department: "",
      designation: "",
      joinDate: new Date().toISOString().split('T')[0],
      username: "",
      password: "",
      confirmPassword: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      profileImage: "",
      status: "Active",
      emailVerified: false,
      phoneVerified: false,
      lastLogin: null,
      permissions: []
    });
  };

  const handleEdit = (user) => {
    setForm({ ...user, confirmPassword: user.password });
    setEditId(user.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete user "${name}"? This action cannot be undone.`)) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const toggleStatus = (id, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "Inactive" : "Active";
    setUsers(users.map(u => u.id === id ? { ...u, status: newStatus } : u));
  };

  const resetPassword = (id, name) => {
    if (window.confirm(`Reset password for "${name}"? New password will be "password123".`)) {
      setUsers(users.map(u => u.id === id ? { ...u, password: "password123" } : u));
      alert(`Password reset for ${name}. New password: password123`);
    }
  };

  const viewUserDetails = (user) => {
    setSelectedUser(user);
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.code?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !roleFilter || u.role === roleFilter;
    const matchesStatus = !statusFilter || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.status === "Active").length;
  const adminUsers = users.filter(u => u.role === "Admin").length;
  const salesUsers = users.filter(u => u.role === "Sales").length;

  // Get unique roles for filter
  const uniqueRoles = [...new Set(users.map(u => u.role).filter(r => r))];

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-users"></i> User Master
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Manage system users, roles, and permissions</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'Add User'}
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-users" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Users</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalUsers}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Active Users</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{activeUsers}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-user-shield" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Administrators</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{adminUsers}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#8b5cf620', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-chart-line" style={{ fontSize: '24px', color: '#8b5cf6' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Sales Team</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{salesUsers}</div>
          </div>
        </div>
      </div>

      {/* User Form */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>
            <i className="fas fa-user-plus"></i> {editId ? 'Edit User' : 'Add New User'}
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>User Code *</label>
              <input type="text" name="code" value={form.code} onChange={handleChange} placeholder="e.g., EMP001" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Full Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Enter full name" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Email *</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="user@company.com" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Phone</label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="Contact number" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Username *</label>
              <input type="text" name="username" value={form.username} onChange={handleChange} placeholder="Login username" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Password *</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? "text" : "password"} name="password" value={form.password} onChange={handleChange} placeholder="Minimum 6 characters" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', paddingRight: '40px' }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer' }}>
                  <i className={`fas fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
                </button>
              </div>
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Confirm Password *</label>
              <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Re-enter password" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Role</label>
              <select name="role" value={form.role} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                <option>Admin</option>
                <option>Accountant</option>
                <option>Sales</option>
                <option>Purchase</option>
                <option>Inventory</option>
                <option>User</option>
              </select>
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Department</label>
              <input type="text" name="department" value={form.department} onChange={handleChange} placeholder="e.g., IT, Sales, Finance" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Designation</label>
              <input type="text" name="designation" value={form.designation} onChange={handleChange} placeholder="e.g., Manager, Executive" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Join Date</label>
              <input type="date" name="joinDate" value={form.joinDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
            </div>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Status</label>
              <select name="status" value={form.status} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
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
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" name="emailVerified" checked={form.emailVerified} onChange={handleChange} />
                <span>Email Verified</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" name="phoneVerified" checked={form.phoneVerified} onChange={handleChange} />
                <span>Phone Verified</span>
              </label>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer' }}>
              <i className="fas fa-save"></i> {editId ? 'Update User' : 'Create User'}
            </button>
            <button onClick={() => setShowForm(false)} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
          <input type="text" placeholder="Search by name, email, username, code..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }}>
          <option value="">All Roles</option>
          {uniqueRoles.map(role => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }}>
          <option value="">All Status</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <button onClick={() => { setSearchTerm(""); setRoleFilter(""); setStatusFilter(""); }} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}>
          <i className="fas fa-undo-alt"></i> Reset
        </button>
      </div>

      {/* Users Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left' }}>Code</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>User</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Contact</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Role</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Department</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Status</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                  <i className="fas fa-users-slash" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                  No users found. Click "Add User" to get started.
                </td>
              </tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#fafbff'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '16px' }}>
                    <strong>{user.code}</strong>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ fontWeight: '600', color: '#1e293b' }}>{user.name}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>@{user.username}</div>
                    {user.designation && <div style={{ fontSize: '11px', color: '#64748b' }}>{user.designation}</div>}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div><i className="fas fa-envelope" style={{ fontSize: '11px', color: '#94a3b8', marginRight: '6px' }}></i> {user.email}</div>
                    {user.phone && <div style={{ marginTop: '4px' }}><i className="fas fa-phone" style={{ fontSize: '11px', color: '#94a3b8', marginRight: '6px' }}></i> {user.phone}</div>}
                    {user.emailVerified && <span style={{ fontSize: '10px', color: '#10b981', marginLeft: '4px' }}>✓ Verified</span>}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ padding: '4px 8px', borderRadius: '20px', fontSize: '11px', background: user.role === 'Admin' ? '#fee2e2' : user.role === 'Sales' ? '#dbeafe' : '#e0e7ff', color: user.role === 'Admin' ? '#dc2626' : '#4f46e5' }}>
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '16px', color: '#64748b', fontSize: '13px' }}>{user.department || '-'}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <button onClick={() => toggleStatus(user.id, user.status)} style={{ padding: '4px 12px', borderRadius: '40px', fontSize: '11px', fontWeight: '600', border: 'none', background: user.status === 'Active' ? '#dcfce7' : '#fee2e2', color: user.status === 'Active' ? '#15803d' : '#991b1b', cursor: 'pointer' }}>
                      {user.status}
                    </button>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button onClick={() => viewUserDetails(user)} style={{ background: '#e0e7ff', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', color: '#4f46e5' }} title="View Details">
                        <i className="fas fa-eye"></i>
                      </button>
                      <button onClick={() => handleEdit(user)} style={{ background: '#fef3c7', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }} title="Edit">
                        <i className="fas fa-edit"></i>
                      </button>
                      <button onClick={() => resetPassword(user.id, user.name)} style={{ background: '#dbeafe', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', color: '#2563eb' }} title="Reset Password">
                        <i className="fas fa-key"></i>
                      </button>
                      <button onClick={() => handleDelete(user.id, user.name)} style={{ background: '#fee2e2', border: 'none', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }} title="Delete">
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

      {/* User Details Modal */}
      {selectedUser && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '24px', padding: '28px', width: '500px', maxWidth: '90%', maxHeight: '80vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0 }}>User Details</h3>
              <button onClick={() => setSelectedUser(null)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>&times;</button>
            </div>
            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '30px', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '24px', color: 'white' }}>{selectedUser.name?.charAt(0)}</span>
                </div>
                <div>
                  <h4 style={{ margin: 0 }}>{selectedUser.name}</h4>
                  <p style={{ margin: '5px 0 0', color: '#64748b', fontSize: '12px' }}>@{selectedUser.username}</p>
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div><strong>User Code:</strong> {selectedUser.code}</div>
              <div><strong>Email:</strong> {selectedUser.email} {selectedUser.emailVerified && <span style={{ color: '#10b981' }}>✓ Verified</span>}</div>
              <div><strong>Phone:</strong> {selectedUser.phone || '-'} {selectedUser.phoneVerified && <span style={{ color: '#10b981' }}>✓ Verified</span>}</div>
              <div><strong>Role:</strong> {selectedUser.role}</div>
              <div><strong>Department:</strong> {selectedUser.department || '-'}</div>
              <div><strong>Designation:</strong> {selectedUser.designation || '-'}</div>
              <div><strong>Join Date:</strong> {selectedUser.joinDate || '-'}</div>
              <div><strong>Status:</strong> <span style={{ color: selectedUser.status === 'Active' ? '#10b981' : '#dc2626' }}>{selectedUser.status}</span></div>
              <div><strong>Address:</strong> {selectedUser.address || '-'}</div>
              <div><strong>City:</strong> {selectedUser.city || '-'}</div>
              <div><strong>State:</strong> {selectedUser.state || '-'}</div>
              <div><strong>Pincode:</strong> {selectedUser.pincode || '-'}</div>
              <div><strong>Last Login:</strong> {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleString() : 'Never'}</div>
              <div><strong>Created At:</strong> {new Date(selectedUser.createdAt).toLocaleString()}</div>
            </div>
            <button onClick={() => setSelectedUser(null)} style={{ marginTop: '20px', width: '100%', background: '#667eea', color: 'white', border: 'none', padding: '10px', borderRadius: '12px', cursor: 'pointer' }}>
              Close
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}