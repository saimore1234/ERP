/* src/pages/sales/SalesPayment.jsx - CORRECTED */
import { useState, useEffect } from "react";

export default function SalesPayment() {
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({
    paymentNo: `SP-${Date.now().toString().slice(-8)}`,
    invoiceId: "",
    customerId: "",
    customerName: "",
    invoiceNo: "",
    invoiceAmount: 0,
    dueAmount: 0,
    paymentDate: new Date().toISOString().split('T')[0],
    amount: "",
    paymentMethod: "Cash",
    referenceNo: "",
    bankName: "",
    chequeDate: "",
    notes: "",
    status: "Completed"
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showNumberPad, setShowNumberPad] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedPayments = JSON.parse(localStorage.getItem("sales_payments")) || [];
    setPayments(savedPayments);
    
    const savedInvoices = JSON.parse(localStorage.getItem("sales_invoices")) || [];
    setInvoices(savedInvoices);
    
    const savedCustomers = JSON.parse(localStorage.getItem("customers")) || [];
    setCustomers(savedCustomers);
  };

  useEffect(() => {
    localStorage.setItem("sales_payments", JSON.stringify(payments));
  }, [payments]);

  const loadInvoiceDetails = (invoiceId) => {
    const invoice = invoices.find(i => i.id == invoiceId);
    if (invoice) {
      const customer = customers.find(c => c.id == invoice.customerId);
      const paidAmount = payments
        .filter(p => p.invoiceId == invoiceId)
        .reduce((sum, p) => sum + (p.amount || 0), 0);
      const dueAmount = (invoice.total || 0) - paidAmount;
      
      setForm({
        ...form,
        invoiceId: invoice.id,
        customerId: invoice.customerId,
        customerName: customer?.name || invoice.customerName,
        invoiceNo: invoice.invoiceNo,
        invoiceAmount: invoice.total || 0,
        dueAmount: dueAmount,
        amount: dueAmount > 0 ? dueAmount : 0
      });
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!form.invoiceId || !form.amount || parseFloat(form.amount) <= 0) {
      alert("Please select an invoice and enter a valid amount");
      return;
    }

    if (parseFloat(form.amount) > parseFloat(form.dueAmount)) {
      alert(`Amount cannot exceed due balance of ₹${parseFloat(form.dueAmount).toLocaleString()}`);
      return;
    }

    const invoice = invoices.find(i => i.id == form.invoiceId);
    if (!invoice) {
      alert("Invoice not found");
      return;
    }

    const existingPayments = payments.filter(p => p.invoiceId == form.invoiceId);
    const totalPaidSoFar = existingPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const newTotalPaid = totalPaidSoFar + parseFloat(form.amount);
    const newPaymentStatus = newTotalPaid >= (invoice.total || 0) ? "Paid" : "Partial";

    const newPayment = {
      ...form,
      id: editId || `SP${Date.now()}`,
      amount: parseFloat(form.amount),
      createdAt: new Date().toISOString(),
      createdBy: localStorage.getItem("user") || "System"
    };

    if (editId) {
      const updated = payments.map(p => p.id === editId ? newPayment : p);
      setPayments(updated);
      
      const allPayments = updated.filter(p => p.invoiceId == form.invoiceId);
      const totalPaid = allPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const updatedInvoices = invoices.map(i => 
        i.id === form.invoiceId ? 
        { ...i, paidAmount: totalPaid, paymentStatus: totalPaid >= i.total ? "Paid" : "Partial" } : i
      );
      setInvoices(updatedInvoices);
      localStorage.setItem("sales_invoices", JSON.stringify(updatedInvoices));
      
      setEditId(null);
    } else {
      setPayments([newPayment, ...payments]);
      
      const updatedInvoices = invoices.map(i => 
        i.id === form.invoiceId ? 
        { ...i, paidAmount: newTotalPaid, paymentStatus: newPaymentStatus } : i
      );
      setInvoices(updatedInvoices);
      localStorage.setItem("sales_invoices", JSON.stringify(updatedInvoices));
      
      const customer = customers.find(c => c.id == form.customerId);
      if (customer) {
        const updatedCustomers = customers.map(c => 
          c.id === form.customerId ? 
          { ...c, outstanding: (c.outstanding || 0) - parseFloat(form.amount) } : c
        );
        setCustomers(updatedCustomers);
        localStorage.setItem("customers", JSON.stringify(updatedCustomers));
      }
    }
    
    resetForm();
    setShowForm(false);
    alert("Payment recorded successfully!");
  };

  const resetForm = () => {
    setForm({
      paymentNo: `SP-${Date.now().toString().slice(-8)}`,
      invoiceId: "",
      customerId: "",
      customerName: "",
      invoiceNo: "",
      invoiceAmount: 0,
      dueAmount: 0,
      paymentDate: new Date().toISOString().split('T')[0],
      amount: "",
      paymentMethod: "Cash",
      referenceNo: "",
      bankName: "",
      chequeDate: "",
      notes: "",
      status: "Completed"
    });
  };

  const handleEdit = (payment) => {
    setForm(payment);
    setEditId(payment.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id, paymentNo) => {
    if (window.confirm(`Delete payment "${paymentNo}"? This action cannot be undone.`)) {
      const paymentToDelete = payments.find(p => p.id === id);
      
      const updatedPayments = payments.filter(p => p.id !== id);
      setPayments(updatedPayments);
      
      const remainingPayments = updatedPayments.filter(p => p.invoiceId === paymentToDelete.invoiceId);
      const totalPaid = remainingPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const invoice = invoices.find(i => i.id === paymentToDelete.invoiceId);
      
      if (invoice) {
        const updatedInvoices = invoices.map(i => 
          i.id === paymentToDelete.invoiceId ? 
          { ...i, paidAmount: totalPaid, paymentStatus: totalPaid >= i.total ? "Paid" : totalPaid > 0 ? "Partial" : "Unpaid" } : i
        );
        setInvoices(updatedInvoices);
        localStorage.setItem("sales_invoices", JSON.stringify(updatedInvoices));
        
        const customer = customers.find(c => c.id === paymentToDelete.customerId);
        if (customer) {
          const updatedCustomers = customers.map(c => 
            c.id === paymentToDelete.customerId ? 
            { ...c, outstanding: (c.outstanding || 0) + (paymentToDelete.amount || 0) } : c
          );
          setCustomers(updatedCustomers);
          localStorage.setItem("customers", JSON.stringify(updatedCustomers));
        }
      }
      
      alert("Payment deleted successfully!");
    }
  };

  const generateReceipt = (payment) => {
    const receiptWindow = window.open('', '_blank', 'width=400,height=600');
    receiptWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Receipt - ${payment.paymentNo}</title>
        <style>
          body { font-family: monospace; padding: 20px; margin: 0; }
          .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
          .title { font-size: 18px; font-weight: bold; margin: 0; }
          .receipt-details { margin-bottom: 15px; font-size: 12px; }
          .amount { font-size: 16px; font-weight: bold; text-align: center; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; font-size: 10px; border-top: 1px dashed #000; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="title">PAYMENT RECEIPT</h1>
          <p>AI ERP SYSTEM<br>123 Business Street, City</p>
        </div>
        <div class="receipt-details">
          <strong>Receipt No:</strong> ${payment.paymentNo}<br>
          <strong>Date:</strong> ${new Date(payment.paymentDate).toLocaleDateString()}<br>
          <strong>Customer:</strong> ${payment.customerName}<br>
          <strong>Invoice No:</strong> ${payment.invoiceNo}<br>
          <strong>Payment Mode:</strong> ${payment.paymentMethod}<br>
          ${payment.referenceNo ? `<strong>Reference:</strong> ${payment.referenceNo}<br>` : ''}
        </div>
        <div class="amount">
          Amount Received: ₹${payment.amount.toLocaleString()}
        </div>
        <div class="footer">
          Thank you for your business!<br>
          This is a computer generated receipt
        </div>
        <script>window.print(); setTimeout(() => window.close(), 1000);<\/script>
      </body>
      </html>
    `);
    receiptWindow.document.close();
  };

  const filteredPayments = payments.filter(p => {
    const matchesSearch = p.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.paymentNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.invoiceNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.referenceNo?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || p.status === statusFilter;
    const matchesDate = (!startDate || new Date(p.paymentDate) >= new Date(startDate)) &&
                        (!endDate || new Date(p.paymentDate) <= new Date(endDate));
    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalPayments = payments.length;
  const totalAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const todayAmount = payments
    .filter(p => new Date(p.paymentDate).toDateString() === new Date().toDateString())
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const NumberPad = ({ value, onChange, onClose }) => {
    const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'];
    
    const handleNumberClick = (num) => {
      if (num === '⌫') {
        onChange(value.toString().slice(0, -1) || '');
      } else {
        onChange(value === '0' ? num : value + num);
      }
    };
    
    return (
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'white', borderTop: '1px solid #e2e8f0', padding: '16px', zIndex: 1000, boxShadow: '0 -4px 6px -1px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', maxWidth: '400px', margin: '0 auto' }}>
          {numbers.map(num => (
            <button key={num} onClick={() => handleNumberClick(num)} style={{ padding: '16px', fontSize: '20px', fontWeight: '600', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'} onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'}>
              {num}
            </button>
          ))}
          <button onClick={onClose} style={{ padding: '16px', fontSize: '16px', fontWeight: '600', border: 'none', borderRadius: '12px', background: '#ef4444', color: 'white', cursor: 'pointer' }}>Close</button>
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            <i className="fas fa-money-bill-wave"></i> Sales Payments
          </h1>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>Record and manage customer payments</p>
        </div>
        <button onClick={() => { resetForm(); setEditId(null); setShowForm(!showForm); }} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 24px', borderRadius: '12px', color: 'white', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(102,126,234,0.4)' }}>
          <i className="fas fa-plus"></i> {showForm ? 'Close Form' : 'New Payment'}
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#667eea20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-receipt" style={{ fontSize: '24px', color: '#667eea' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Payments</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>{totalPayments}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-rupee-sign" style={{ fontSize: '24px', color: '#10b981' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Total Amount</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>₹{totalAmount.toLocaleString()}</div>
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="fas fa-calendar-day" style={{ fontSize: '24px', color: '#f59e0b' }}></i>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: '#64748b' }}>Today's Collection</div>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>₹{todayAmount.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Payment Form */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: '24px', marginBottom: '32px', padding: '28px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', animation: 'slideIn 0.3s ease' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>
            <i className="fas fa-hand-holding-usd"></i> {editId ? 'Edit Payment' : 'Record New Payment'}
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '24px' }}>
            <div>
              <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Select Invoice *</label>
              <select 
                value={form.invoiceId} 
                onChange={(e) => loadInvoiceDetails(e.target.value)} 
                style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}
                required
              >
                <option value="">Select Invoice</option>
                {invoices
                  .filter(i => i.paymentStatus !== "Paid")
                  .map(inv => {
                    const paidAmount = payments
                      .filter(p => p.invoiceId === inv.id)
                      .reduce((sum, p) => sum + (p.amount || 0), 0);
                    const due = (inv.total || 0) - paidAmount;
                    return (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoiceNo} - {inv.customerName} - Due: ₹{due.toLocaleString()}
                      </option>
                    );
                  })}
              </select>
            </div>
            
            {form.invoiceId && (
              <>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Customer</label>
                  <input type="text" value={form.customerName} readOnly style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Invoice Amount</label>
                  <input type="text" value={`₹${form.invoiceAmount.toLocaleString()}`} readOnly style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Due Amount</label>
                  <input type="text" value={`₹${form.dueAmount.toLocaleString()}`} readOnly style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', background: '#fef3c7', color: '#d97706', fontWeight: '600' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Payment Amount *</label>
                  <input 
                    type="number" 
                    name="amount" 
                    value={form.amount} 
                    onChange={handleChange}
                    onFocus={() => setShowNumberPad(true)}
                    placeholder="Enter amount"
                    style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px', fontSize: '16px', fontWeight: '600' }}
                  />
                </div>
              </>
            )}
          </div>

          {form.invoiceId && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Payment Date</label>
                  <input type="date" name="paymentDate" value={form.paymentDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Payment Method</label>
                  <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }}>
                    <option>Cash</option>
                    <option>Card</option>
                    <option>UPI</option>
                    <option>Cheque</option>
                    <option>Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Reference No.</label>
                  <input type="text" name="referenceNo" value={form.referenceNo} onChange={handleChange} placeholder="Cheque/Transaction/UTR No." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                </div>
                {form.paymentMethod === "Cheque" && (
                  <>
                    <div>
                      <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Bank Name</label>
                      <input type="text" name="bankName" value={form.bankName} onChange={handleChange} placeholder="Bank name" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                    </div>
                    <div>
                      <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Cheque Date</label>
                      <input type="date" name="chequeDate" value={form.chequeDate} onChange={handleChange} style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
                    </div>
                  </>
                )}
              </div>
              <div>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Notes</label>
                <textarea name="notes" rows="2" value={form.notes} onChange={handleChange} placeholder="Additional notes" style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '12px' }} />
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button onClick={handleSubmit} disabled={!form.invoiceId || !form.amount} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '12px 32px', borderRadius: '40px', color: 'white', fontWeight: '600', cursor: 'pointer', opacity: !form.invoiceId || !form.amount ? 0.5 : 1 }}>
              <i className="fas fa-save"></i> {editId ? 'Update Payment' : 'Record Payment'}
            </button>
            <button onClick={() => setShowForm(false)} style={{ background: '#f1f5f9', border: 'none', padding: '12px 32px', borderRadius: '40px', color: '#475569', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}></i>
          <input type="text" placeholder="Search by customer, invoice, payment no..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '10px 10px 10px 35px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        </div>
        <input type="date" placeholder="From Date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <input type="date" placeholder="To Date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }} />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '10px', border: '1px solid #e2e8f0', borderRadius: '40px' }}>
          <option value="">All Status</option>
          <option>Completed</option><option>Pending</option><option>Cancelled</option>
        </select>
        <button onClick={() => { setSearchTerm(""); setStartDate(""); setEndDate(""); setStatusFilter(""); }} style={{ background: '#f1f5f9', border: 'none', padding: '10px 20px', borderRadius: '40px', cursor: 'pointer' }}>
          <i className="fas fa-undo-alt"></i> Reset
        </button>
      </div>

      {/* Payments Table */}
      <div style={{ background: 'white', borderRadius: '20px', overflow: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', textAlign: 'left' }}>Payment No.</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Date</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Customer</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Invoice No.</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Amount</th>
              <th style={{ padding: '16px', textAlign: 'left' }}>Payment Mode</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Receipt</th>
              <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                  <i className="fas fa-money-bill-wave" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.5 }}></i>
                  No payments found
                </td>
              </tr>
            ) : (
              filteredPayments.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px' }}><strong>{p.paymentNo}</strong></td>
                  <td style={{ padding: '16px' }}>{new Date(p.paymentDate).toLocaleDateString()}</td>
                  <td style={{ padding: '16px' }}>{p.customerName}</td>
                  <td style={{ padding: '16px' }}>{p.invoiceNo}</td>
                  <td style={{ padding: '16px', textAlign: 'right', fontWeight: '600', color: '#059669' }}>₹{p.amount.toLocaleString()}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ padding: '4px 12px', borderRadius: '40px', fontSize: '12px', background: '#fef3c7', color: '#d97706' }}>{p.paymentMethod}</span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <button onClick={() => generateReceipt(p)} style={{ background: '#e0e7ff', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#4f46e5' }}>
                      <i className="fas fa-print"></i> Receipt
                    </button>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <button onClick={() => handleEdit(p)} style={{ marginRight: '8px', background: '#fef3c7', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#d97706' }}>Edit</button>
                    <button onClick={() => handleDelete(p.id, p.paymentNo)} style={{ background: '#fee2e2', border: 'none', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
              <td colSpan="4" style={{ padding: '12px 16px', fontWeight: '600' }}>Total</td>
              <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: '700', color: '#059669' }}>
                ₹{filteredPayments.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString()}
              </td>
              <td colSpan="3"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {showNumberPad && (
        <NumberPad 
          value={form.amount} 
          onChange={(val) => setForm({ ...form, amount: val })} 
          onClose={() => setShowNumberPad(false)} 
        />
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