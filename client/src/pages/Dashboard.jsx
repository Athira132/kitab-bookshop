import { useState, useEffect } from 'react';
import { getDashboardStats, getOrders } from '../services/orderService';
import { getBooks } from '../services/bookService';

function Dashboard() {
  const [stats, setStats] = useState({ todaySales: 0, pendingOrders: 0, totalOrders: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  useEffect(() => {
    const load = () => {
      getDashboardStats().then((r) => setStats(r.data.data)).catch(console.error);
      getOrders().then((r) => setRecentOrders(r.data.data.slice(0, 5))).catch(console.error);
      getBooks({ stock: 'low' }).then((r) => setLowStock(r.data.data.slice(0, 5))).catch(console.error);
    };
    load();
    const interval = setInterval(load, 15000); // auto-refresh so staff see new billed orders live
    return () => clearInterval(interval);
  }, []);

  const statusBadge = (s) => {
    if (s === 'paid') return <span className="badge badge-success">Collected & Paid</span>;
    if (s === 'pending') return <span className="badge badge-warning">Awaiting pickup</span>;
    return <span className="badge badge-danger">Cancelled</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-breadcrumb">Catalog / Overview</div>
        <div className="page-title">Dashboard</div>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Today's Sales</div>
          <div className="stat-value">₹{stats.todaySales.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{stats.totalOrders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Awaiting Pickup</div>
          <div className="stat-value">{stats.pendingOrders}</div>
          {stats.pendingOrders > 0 && <div className="stat-change" style={{ color: '#854F0B' }}>Customers to collect & pay</div>}
        </div>
        <div className="stat-card">
          <div className="stat-label">Low Stock Books</div>
          <div className="stat-value">{lowStock.length}</div>
          {lowStock.length > 0 && <div className="stat-change" style={{ color: '#A32D2D' }}>Reorder soon</div>}
        </div>
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="panel-header"><span className="panel-title">Recent Orders</span></div>
          {recentOrders.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#888', fontSize: 13 }}>No orders yet</div>
          ) : (
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td style={{ fontWeight: 500, fontSize: 12 }}>#{o._id.slice(-6).toUpperCase()}</td>
                    <td>{o.customer?.name || '—'}</td>
                    <td style={{ fontWeight: 500 }}>₹{o.total}</td>
                    <td>{statusBadge(o.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="panel">
          <div className="panel-header"><span className="panel-title">Low Stock Alert</span></div>
          {lowStock.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#888', fontSize: 13 }}>All books are well stocked</div>
          ) : (
            <table>
              <thead><tr><th>Book</th><th>Stock</th></tr></thead>
              <tbody>
                {lowStock.map((b) => (
                  <tr key={b._id}>
                    <td>
                      <div style={{ fontWeight: 500, fontSize: 13 }}>{b.title}</div>
                      <div style={{ fontSize: 11, color: '#888' }}>{b.author}</div>
                    </td>
                    <td>
                      {b.stock <= 3
                        ? <span className="badge badge-danger">Critical ({b.stock})</span>
                        : <span className="badge badge-warning">Low ({b.stock})</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
