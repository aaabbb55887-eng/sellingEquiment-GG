import { Link, useLocation } from 'wouter';
import { AdminPinGate, useAdminAuth } from './pin-gate';

const navItems = [
  { href: '/', label: 'Dashboard', icon: '◈' },
  { href: '/products', label: 'Products', icon: '⬡' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
  { href: '/orders', label: 'Orders', icon: '◉' },
];

function Sidebar() {
  // useLocation() inside the nested /admin router returns the path relative
  // to the nest base (e.g. "/products"), so it can be compared to item.href directly.
  const [currentPath] = useLocation();
  const { logout } = useAdminAuth();

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-logo">
        <Link href="/">
          <span className="admin-logo-text">NETFORGE</span>
          <span className="admin-logo-tag">ADMIN</span>
        </Link>
      </div>
      <nav className="admin-nav">
        {navItems.map(item => (
          <Link key={item.href} href={item.href}>
            <div className={`admin-nav-item${currentPath === item.href ? ' active' : ''}`}>
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          </Link>
        ))}
      </nav>
      <div className="admin-sidebar-footer">
        <Link href="~/">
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
