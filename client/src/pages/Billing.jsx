import { useState, useEffect } from 'react';
import { getCustomers, createCustomer } from '../services/customerService';
import { getBooks } from '../services/bookService';
import { createStaffOrder, getOrders } from '../services/orderService';

const emptyNewCustomer = { name: '', email: '', phone: '' };

function Billing() {
  const [customers, setCustomers] = useState([]);
  const [books, setBooks] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  const [customerMode, setCustomerMode] = useState('existing'); // 'existing' | 'new'
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [newCustomer, setNewCustomer] = useState(emptyNewCustomer);

  const [items, setItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const loadCustomers = () => getCustomers().then((r) => setCustomers(r.data.data));
  const loadOrders = () => getOrders().then((r) => setRecentOrders(r.data.data.slice(0, 6)));

  useEffect(() => {
    loadCustomers();
    getBooks().then((r) => setBooks(r.data.data));
    loadOrders();
  }, []);

  const addItem = (bookId) => {
    if (!bookId) return;
    const existing = items.find((i) => i.book === bookId);
    if (existing) {
      setItems(items.map((i) => i.book === bookId ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      const book = books.find((b) => b._id === bookId);
      setItems([...items, { book: bookId, title: book.title, price: book.price, quantity: 1, stock: book.stock }]);
    }
  };

  const removeItem = (bookId) => setItems(items.filter((i) => i.book !== bookId));

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const resetForm = () => {
    setItems([]);
    setSelectedCustomer('');
    setNewCustomer(emptyNewCustomer);
    setCustomerMode('existing');
  };

  const handleBill = async () => {
    if (items.length === 0) {
      setMessage('❌ Please add at least one book.');
      return;
    }

    let customerId = selectedCustomer;

    if (customerMode === 'new') {
      if (!newCustomer.name.trim() || !newCustomer.email.trim() || !newCustomer.phone.trim()) {
        setMessage("❌ Please fill in the new customer's name, email, and phone.");
        return;
      }
    } else if (!selectedCustomer) {
      setMessage('❌ Please select a customer.');
      return;
    }

    setSaving(true);
    setMessage('');
    try {
      if (customerMode === 'new') {
        const created = await createCustomer({
          name: newCustomer.name.trim(),
          email: newCustomer.email.trim().toLowerCase(),
          phone: newCustomer.phone.trim(),
        });
        customerId = created.data.data._id;
      }

      await createStaffOrder({
        customer: customerId,
        items: items.map(({ book, quantity }) => ({ book, quantity })),
        paymentMethod,
      });

      setMessage('✅ Bill generated — payment collected and stock updated.');
      resetForm();
      loadOrders();
      loadCustomers();
    } catch (e) {
      setMessage('❌ ' + (e.response?.data?.message || 'Failed to create order.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="two-col">
      <div className="panel">
        <div className="panel-header"><span className="panel-title">Assisted Billing</span></div>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
         

          {message && <p style={{ fontSize: 13, padding: '8px 12px', background: '#f5f5f0', borderRadius: 8 }}>{message}</p>}

          <div style={{ display: 'flex', gap: 4, background: '#f5f5f0', padding: 3, borderRadius: 8, border: '0.5px solid #e5e5e0', width: 'fit-content' }}>
            {['existing', 'new'].map((m) => (
              <button key={m} onClick={() => setCustomerMode(m)}
                style={{ padding: '5px 12px', fontSize: 12, border: 'none', borderRadius: 6, cursor: 'pointer',
                  background: customerMode === m ? '#fff' : 'transparent', color: customerMode === m ? '#1a1a1a' : '#888',
                  boxShadow: customerMode === m ? '0 0 0 0.5px #d0d0c8' : 'none' }}>
                {m === 'existing' ? 'Existing Customer' : '+ New Customer'}
              </button>
            ))}
          </div>

          {customerMode === 'existing' ? (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Customer</label>
              <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)}>
                <option value="">Select customer…</option>
                {customers.map((c) => <option key={c._id} value={c._id}>{c.name} — {c.phone}</option>)}
              </select>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Name</label>
                <input value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} placeholder="Customer name" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Email</label>
                <input type="email" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} placeholder="customer@email.com" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Phone</label>
                <input value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} placeholder="+91 ..." />
              </div>
            </div>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Add Book</label>
            <select onChange={(e) => { addItem(e.target.value); e.target.value = ''; }}>
              <option value="">Select book to add…</option>
              {books.map((b) => <option key={b._id} value={b._id} disabled={b.stock === 0}>{b.title} — ₹{b.price} {b.stock === 0 ? '(out of stock)' : `(${b.stock} left)`}</option>)}
            </select>
          </div>

          <div style={{ background: '#f9f9f6', borderRadius: 8, padding: 12 }}>
            <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>Bill items</div>
            {items.length === 0 && <div style={{ fontSize: 13, color: '#aaa' }}>No items added yet</div>}
            {items.map((item) => (
              <div key={item.book} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13, padding: '5px 0', borderBottom: '0.5px solid #e5e5e0' }}>
                <span>{item.title} × {item.quantity}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontWeight: 500 }}>₹{item.price * item.quantity}</span>
                  <button onClick={() => removeItem(item.book)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888', fontSize: 14 }}>✕</button>
                </div>
              </div>
            ))}
            {items.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 500, paddingTop: 8 }}>
                <span>Total</span><span>₹{total}</span>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}
              style={{ flex: 1, padding: '8px 10px', border: '0.5px solid #d0d0c8', borderRadius: 8, fontSize: 13 }}>
              <option>Cash</option><option>UPI</option><option>Card</option>
            </select>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleBill} disabled={saving}>
              {saving ? 'Generating…' : 'Generate Bill (Paid)'}
            </button>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header"><span className="panel-title">Recent Transactions</span></div>
        {recentOrders.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center', color: '#888', fontSize: 13 }}>No transactions yet</div>
        ) : (
          recentOrders.map((o) => (
            <div key={o._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '0.5px solid #f0f0ec', fontSize: 13 }}>
              <div>
                <div style={{ fontWeight: 500 }}>₹{o.total}</div>
                <div style={{ fontSize: 11, color: '#888' }}>{o.customer?.name} · {o.paymentMethod}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: '#888' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</div>
                {o.status === 'paid'
                  ? <span className="badge badge-success">Collected & Paid</span>
                  : o.status === 'pending'
                  ? <span className="badge badge-warning">Awaiting pickup</span>
                  : <span className="badge badge-danger">Cancelled</span>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Billing;
