import { useState, useEffect } from 'react';
import { getCustomers, createCustomer, updateCustomer } from '../services/customerService';

const emptyForm = { name: '', email: '', phone: '', address: '' };

function CustomerModal({ customer, onClose, onSave }) {
  const [form, setForm] = useState(customer || emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const handleSave = async () => {
    if (!form.name || !form.email || !form.phone) { setError('Name, email and phone are required.'); return; }
    setSaving(true);
    try { await onSave(form); onClose(); }
    catch (e) { setError(e.response?.data?.message || 'Failed to save.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{customer ? 'Edit Customer' : 'Add Customer'}</span>
          <button className="btn" onClick={onClose}>✕</button>
        </div>
        {error && <p style={{ color: '#A32D2D', fontSize: 12, marginBottom: 12 }}>{error}</p>}
        <div className="form-group"><label>Name *</label><input value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
        <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></div>
        <div className="form-group"><label>Phone *</label><input value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
        <div className="form-group"><label>Address</label><input value={form.address} onChange={(e) => set('address', e.target.value)} /></div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
}

function initials(name) {
  return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}

const avatarColors = ['#E6F1FB:#185FA5', '#E1F5EE:#0F6E56', '#FAEEDA:#854F0B', '#FBEAF0:#993556', '#EAF3DE:#3B6D11'];

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await getCustomers(search ? { search } : {});
      setCustomers(res.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search]);

  const handleSave = async (form) => {
    if (modal?._id) await updateCustomer(modal._id, form);
    else await createCustomer(form);
    fetch();
  };

  return (
    <div>
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Customers</span>
          <button className="btn btn-primary" onClick={() => setModal('add')}>+ Add Customer</button>
        </div>
        <div className="search-bar">
          <span>🔍</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, or phone…" />
        </div>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#888', fontSize: 13 }}>Loading…</div>
        ) : customers.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#888', fontSize: 13 }}>No customers found</div>
        ) : (
          <table>
            <thead><tr><th>Customer</th><th>Phone</th><th>Address</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {customers.map((c, i) => {
                const [bg, color] = avatarColors[i % avatarColors.length].split(':');
                return (
                  <tr key={c._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 500, color, flexShrink: 0 }}>
                          {initials(c.name)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{c.name}</div>
                          <div style={{ fontSize: 11, color: '#888' }}>{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{c.phone}</td>
                    <td style={{ fontSize: 12, color: '#888' }}>{c.address || '—'}</td>
                    <td style={{ fontSize: 12, color: '#888' }}>{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                    <td><button className="btn" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => setModal(c)}>Edit</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <CustomerModal
          customer={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

export default Customers;
