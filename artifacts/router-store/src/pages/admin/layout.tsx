import { Link, useLocation } from 'wouter';
import { AdminPinGate, useAdminAuth } from './pin-gate';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: '◈' },
  { href: '/admin/products', label: 'Products', icon: '⬡' },
  { href: '/admin/settings', label: 'Settings', icon: '⚙' },
  { href: '/admin/orders', label: 'Orders', icon: '◉' },
];

function Sidebar() {
  const [location] = useLocation();
  const { logout } = useAdminAuth();

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-logo">
        <Link href="/admin">
          <span className="admin-logo-text">NETFORGE</span>
          <span className="admin-logo-tag">ADMIN</span>
        </Link>
      </div>
      <nav className="admin-nav">
        {navItems.map(item => (
          <Link key={item.href} href={item.href}>
            <div className={`admin-nav-item${location === item.href ? ' active' : ''}`}>
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          </Link>
        ))}
      </nav>
      <div className="admin-sidebar-footer">
        <Link href="/">
          <div className="admin-nav-item">
            <span className="admin-nav-icon">→</span>
            <span>View Store</span>
          </div>
        </Link>
        <div className="admin-nav-item admin-nav-logout" onClick={logout} style={{ cursor: 'pointer', color: '#555', marginTop: 4 }}>
          <span className="admin-nav-icon">⏻</span>
          <span>Lock Admin</span>
        </div>
      </div>
    </aside>
  );
}

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-root">
      <Sidebar />
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminPinGate>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AdminPinGate>
  );
}
