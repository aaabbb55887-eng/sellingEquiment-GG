import { useEffect, useState } from 'react';
import { adminFetch } from './api';

interface Settings {
  storeName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  accentColor: string;
  announcementBar: string;
  announcementEnabled: string;
  featuredProductId: string;
}

const defaults: Settings = {
  storeName: 'NETFORGE',
  heroTitle: 'DOMINATE THE NETWORK',
  heroSubtitle: 'We build high-performance, military-grade networking hardware for enthusiasts who refuse to compromise on latency, bandwidth, or aesthetic.',
  heroCtaText: 'CONFIGURE YOURS',
  accentColor: '#00ff88',
  announcementBar: 'FREE SHIPPING ON ALL ORDERS OVER $299 | LIFETIME SUPPORT',
  announcementEnabled: 'true',
  featuredProductId: '1',
};

export function AdminSettings() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [products, setProducts] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    adminFetch('/api/admin/settings').then(r => r.json()).then(s => setSettings(s)).catch(() => {});
    adminFetch('/api/admin/products').then(r => r.json()).then(p => setProducts(p)).catch(() => {});
  }, []);

  const set = (k: keyof Settings, v: string) => setSettings(s => ({ ...s, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setSaved(false);
    await adminFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1 className="admin-title">Site Settings</h1>
        {saved && <span className="admin-badge admin-badge-green">Saved!</span>}
      </div>

      <form onSubmit={save} className="admin-form">
        <div className="admin-settings-section">
          <h2 className="admin-section-title">Store Identity</h2>
          <div className="admin-field">
            <label>Store Name</label>
            <input value={settings.storeName} onChange={e => set('storeName', e.target.value)} />
          </div>
          <div className="admin-field">
            <label>Accent Color</label>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <input type="color" value={settings.accentColor} onChange={e => set('accentColor', e.target.value)}
                style={{ width: 60, height: 40, padding: 4, borderRadius: 6, border: '1px solid #333', background: 'transparent', cursor: 'pointer' }} />
              <input value={settings.accentColor} onChange={e => set('accentColor', e.target.value)} style={{ flex: 1 }} />
            </div>
          </div>
        </div>

        <div className="admin-settings-section">
          <h2 className="admin-section-title">Homepage Hero</h2>
          <div className="admin-field">
            <label>Hero Title</label>
            <input value={settings.heroTitle} onChange={e => set('heroTitle', e.target.value)} />
          </div>
          <div className="admin-field">
            <label>Hero Subtitle</label>
            <textarea rows={3} value={settings.heroSubtitle} onChange={e => set('heroSubtitle', e.target.value)} />
          </div>
          <div className="admin-field">
            <label>CTA Button Text</label>
            <input value={settings.heroCtaText} onChange={e => set('heroCtaText', e.target.value)} />
          </div>
          <div className="admin-field">
            <label>Featured Product (shown in hero)</label>
            <select value={settings.featuredProductId} onChange={e => set('featuredProductId', e.target.value)}>
              {products.map(p => (
                <option key={p.id} value={String(p.id)}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-settings-section">
          <h2 className="admin-section-title">Announcement Bar</h2>
          <div className="admin-field admin-field-check">
            <label>
              <input type="checkbox"
                checked={settings.announcementEnabled === 'true'}
                onChange={e => set('announcementEnabled', e.target.checked ? 'true' : 'false')} />
              Show announcement bar
            </label>
          </div>
          <div className="admin-field">
            <label>Announcement Text</label>
            <input value={settings.announcementBar} onChange={e => set('announcementBar', e.target.value)} />
          </div>
        </div>

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
