import { useState, useEffect } from 'react';
import { getOrders, updateOrderStatus } from '../services/orderService';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const res = await getOrders(params);
      setOrders(res.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetch();
    const interval = setInterval(fetch, 15000); // auto-refresh every 15s so new orders show up
    return () => clearInterval(interval);
  }, [statusFilter]);

  const handleStatus = async (id, status) => {
    if (status === 'paid' && !window.confirm('Confirm payment received and books handed over? This will reduce stock.')) {
      return;
    }
    try {
      await updateOrderStatus(id, status);
      fetch();
    } catch (e) {
      alert(e.response?.data?.message || 'Could not update order status.');
    }
  };

  const statusBadge = (s) => {
    if (s === 'paid') return <span className="badge badge-success">Collected & Paid</span>;
    if (s === 'pending') return <span className="badge badge-warning">Awaiting pickup</span>;
    return <span className="badge badge-danger">Cancelled</span>;
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">
          Orders
          {orders.filter((o) => o.status === 'pending').length > 0 && (
            <span className="badge badge-warning" style={{ marginLeft: 8 }}>
              {orders.filter((o) => o.status === 'pending').length} awaiting pickup
            </span>
          )}
        </span>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          style={{ fontSize: 12, padding: '6px 10px', border: '0.5px solid #d0d0c8', borderRadius: 8 }}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#888', fontSize: 13 }}>Loading…</div>
      ) : orders.length === 0 ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#888', fontSize: 13 }}>No orders found</div>
      ) : (
        <table>
          <thead>
            <tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td style={{ fontWeight: 500, fontSize: 12 }}>#{o._id.slice(-6).toUpperCase()}</td>
                <td>{o.customer?.name || '—'}</td>
                <td>{o.items.length} book{o.items.length !== 1 ? 's' : ''}</td>
                <td style={{ fontWeight: 500 }}>₹{o.total}</td>
                <td style={{ fontSize: 12, color: '#888' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                <td>{statusBadge(o.status)}</td>
                <td>
                  {o.status === 'pending' && (
                    <>
                      <button className="btn btn-primary" style={{ fontSize: 11, padding: '3px 8px', marginRight: 4 }}
                        onClick={() => handleStatus(o._id, 'paid')}>Mark Collected & Paid</button>
                      <button className="btn btn-danger" style={{ fontSize: 11, padding: '3px 8px' }}
                        onClick={() => handleStatus(o._id, 'cancelled')}>Cancel</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Orders;
