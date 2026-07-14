import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { adminFetch } from './api';

interface Stats {
  totalProducts: number;
  featuredCount: number;
  categories: string[];
  avgRating: number;
}

export function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/products/stats').then(r => r.json()).then(setStats).catch(() => {});
    adminFetch('/api/admin/orders').then(r => r.json()).then(setOrders).catch(() => {});
  }, []);

  const cards = [
    { label: 'Total Products', value: stats?.totalProducts ?? '—', icon: '⬡', link: '/products' },
    { label: 'Featured', value: stats?.featuredCount ?? '—', icon: '★', link: '/products' },
    { label: 'Categories', value: stats?.categories?.length ?? '—', icon: '◈', link: '/products' },
    { label: 'Orders', value: orders.length, icon: '◉', link: '/orders' },
  ];

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1 className="admin-title">Dashboard</h1>
        <Link href="/products/new">
          <button className="admin-btn-primary">+ New Product</button>
        </Link>
      </div>

      <div className="admin-stats-grid">
        {cards.map(c => (
          <Link key={c.label} href={c.link}>
            <div className="admin-stat-card hover-elevate">
              <div className="admin-stat-icon">{c.icon}</div>
              <div className="admin-stat-value">{c.value}</div>
              <div className="admin-stat-label">{c.label}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="admin-section">
        <h2 className="admin-section-title">Quick Links</h2>
        <div className="admin-quick-links">
          <Link href="/products"><div className="admin-quick-card">Manage Products</div></Link>
          <Link href="/settings"><div className="admin-quick-card">Site Settings</div></Link>
          <Link href="/orders"><div className="admin-quick-card">View Orders</div></Link>
          <Link href="~/"><div className="admin-quick-card">View Store →</div></Link>
        </div>
      </div>
    </div>
  );
}
