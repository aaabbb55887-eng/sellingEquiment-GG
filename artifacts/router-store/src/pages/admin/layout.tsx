import { Link, useLocation } from 'wouter';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: '◈' },
  { href: '/admin/products', label: 'Products', icon: '⬡' },
  { href: '/admin/settings', label: 'Settings', icon: '⚙' },
  { href: '/admin/orders', label: 'Orders', icon: '◉' },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="admin-root">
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
        </div>
      </aside>
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}
