import { useEffect, useState } from 'react';
import { adminFetch } from './api';

interface Order { id: number; status: string; customer: { firstName: string; lastName: string; email: string }; total: number; createdAt: string; }

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/api/admin/orders').then(r => r.json()).then(d => { setOrders(d); setLoading(false); });
  }, []);

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1 className="admin-title">Orders</h1>
        <span className="admin-hint">{orders.length} total orders</span>
      </div>

      {loading ? (
        <div className="admin-loading">Loading...</div>
      ) : orders.length === 0 ? (
        <div className="admin-empty">No orders yet.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td className="admin-td-price">#{o.id}</td>
                  <td>{o.customer?.firstName} {o.customer?.lastName}</td>
                  <td className="admin-td-name">{o.customer?.email}</td>
                  <td className="admin-td-price">${o.total?.toFixed(2)}</td>
                  <td><span className="admin-badge admin-badge-green">{o.status}</span></td>
                  <td>{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
