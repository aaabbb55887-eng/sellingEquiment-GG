import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'wouter';
import { adminFetch } from './api';

interface Spec { label: string; value: string; }

interface FormState {
  name: string;
  slug: string;
  basePrice: string;
  category: string;
  shortDescription: string;
  description: string;
  images: string;
  badge: string;
  featured: boolean;
  rating: string;
  reviewCount: string;
  specs: Spec[];
}

const empty: FormState = {
  name: '', slug: '', basePrice: '', category: '', shortDescription: '',
  description: '', images: '', badge: '', featured: false, rating: '4.5',
  reviewCount: '0', specs: [{ label: '', value: '' }],
};

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function AdminProductForm() {
  const params = useParams<{ id: string }>();
  const isNew = !params.id || params.id === 'new';
  const [form, setForm] = useState<FormState>(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState('');
  const [importNotice, setImportNotice] = useState('');
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!isNew) {
      adminFetch(`/api/admin/products/${params.id}`)
        .then(r => r.json())
        .then(p => {
          setForm({
            name: p.name, slug: p.slug, basePrice: String(p.basePrice),
            category: p.category, shortDescription: p.shortDescription,
            description: p.description || '',
            images: Array.isArray(p.images) ? p.images.join('\n') : '',
            badge: p.badge || '', featured: p.featured,
            rating: String(p.rating || 4.5), reviewCount: String(p.reviewCount || 0),
            specs: Array.isArray(p.specs) && p.specs.length ? p.specs : [{ label: '', value: '' }],
          });
        });
    }
  }, [params.id]);

  const set = (k: keyof FormState, v: any) => setForm(f => ({ ...f, [k]: v }));

  const setSpec = (i: number, k: 'label' | 'value', v: string) => {
    const specs = [...form.specs];
    specs[i] = { ...specs[i], [k]: v };
    set('specs', specs);
  };
  const addSpec = () => set('specs', [...form.specs, { label: '', value: '' }]);
  const removeSpec = (i: number) => set('specs', form.specs.filter((_, idx) => idx !== i));

  const handleImport = async () => {
    const url = importUrl.trim();
    if (!url) return;
    setImporting(true);
    setImportError('');
    setImportNotice('');
    try {
      const r = await adminFetch('/api/admin/products/import-url', {
        method: 'POST',
        body: JSON.stringify({ url }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setImportError(d.error || 'Could not import from that URL');
        return;
      }
      setForm(f => {
        const existingImages = f.images.split('\n').map(s => s.trim()).filter(Boolean);
        const newImages = Array.isArray(d.images) ? d.images.filter((img: string) => !existingImages.includes(img)) : [];
        return {
          ...f,
          name: d.name || f.name,
          slug: f.slug || (d.name ? slugify(d.name) : f.slug),
          shortDescription: d.shortDescription || f.shortDescription,
          description: d.description || f.description,
          basePrice: d.basePrice != null ? String(d.basePrice) : f.basePrice,
          images: [...newImages, ...existingImages].join('\n'),
        };
      });
      setImportNotice('Pulled the name, description, price and photo from that page — double-check everything below before saving.');
    } catch {
      setImportError('Could not reach that URL. Check the link and try again.');
    } finally {
      setImporting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    const body = {
      name: form.name, slug: form.slug || slugify(form.name),
      basePrice: parseFloat(form.basePrice),
      category: form.category, shortDescription: form.shortDescription,
      description: form.description,
      images: form.images.split('\n').map(s => s.trim()).filter(Boolean),
      badge: form.badge || null, featured: form.featured,
      rating: parseFloat(form.rating), reviewCount: parseInt(form.reviewCount),
      specs: form.specs.filter(s => s.label),
    };
    const url = isNew ? '/api/admin/products' : `/api/admin/products/${params.id}`;
    const method = isNew ? 'POST' : 'PUT';
    const r = await adminFetch(url, { method, body: JSON.stringify(body) });
    if (r.ok) {
      navigate('/admin/products');
    } else {
      const d = await r.json().catch(() => ({}));
      setError(d.error || 'Save failed');
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1 className="admin-title">{isNew ? 'New Product' : 'Edit Product'}</h1>
        <button className="admin-btn-secondary" onClick={() => navigate('/admin/products')}>← Back</button>
      </div>

      <form onSubmit={handleSubmit} className="admin-form">
        {error && <div className="admin-error">{error}</div>}

        {isNew && (
          <div className="admin-field admin-import-box">
            <label>Import From A Product Page (paste a Google Shopping or store link)</label>
            <div className="admin-import-row">
              <input
                value={importUrl}
                onChange={e => setImportUrl(e.target.value)}
                placeholder="https://www.google.com/shopping/product/..."
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleImport(); } }}
              />
              <button type="button" className="admin-btn-secondary" onClick={handleImport} disabled={importing || !importUrl.trim()}>
                {importing ? 'Fetching…' : 'Fetch Details'}
              </button>
            </div>
            {importError && <div className="admin-error" style={{ marginTop: 8 }}>{importError}</div>}
            {importNotice && !importError && <div className="admin-import-notice">{importNotice}</div>}
          </div>
        )}

        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Product Name *</label>
            <input required value={form.name} onChange={e => { set('name', e.target.value); if (isNew) set('slug', slugify(e.target.value)); }} placeholder="Xiaomi AX9000" />
          </div>
          <div className="admin-field">
            <label>Slug *</label>
            <input required value={form.slug} onChange={e => set('slug', e.target.value)} placeholder="xiaomi-ax9000" />
          </div>
          <div className="admin-field">
            <label>Base Price ($) *</label>
            <input required type="number" step="0.01" value={form.basePrice} onChange={e => set('basePrice', e.target.value)} placeholder="449.99" />
          </div>
          <div className="admin-field">
            <label>Category *</label>
            <input required value={form.category} onChange={e => set('category', e.target.value)} placeholder="Tri-Band" />
          </div>
          <div className="admin-field">
            <label>Badge (optional)</label>
            <input value={form.badge} onChange={e => set('badge', e.target.value)} placeholder="FLAGSHIP" />
          </div>
          <div className="admin-field">
            <label>Rating</label>
            <input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={e => set('rating', e.target.value)} />
          </div>
          <div className="admin-field">
            <label>Review Count</label>
            <input type="number" value={form.reviewCount} onChange={e => set('reviewCount', e.target.value)} />
          </div>
          <div className="admin-field admin-field-check">
            <label>
              <input type="checkbox" checked={form.featured} onChange={e => set('featured', e.target.checked)} />
              Featured on homepage
            </label>
          </div>
        </div>

        <div className="admin-field">
          <label>Short Description *</label>
          <input required value={form.shortDescription} onChange={e => set('shortDescription', e.target.value)} placeholder="One-line tagline shown on product cards" />
        </div>

        <div className="admin-field">
          <label>Full Description</label>
          <textarea rows={5} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Detailed product description..." />
        </div>

        <div className="admin-field">
          <label>Images (one filename or path per line)</label>
          <textarea rows={5} value={form.images} onChange={e => set('images', e.target.value)} placeholder={"/attached_assets/76506852_1783994548223_no_bg.png\n/attached_assets/xiaomi-ax9000-side_no_bg.png"} />
          <div className="admin-hint">
            Available clean images: 76506852_1783994548223_no_bg.png · Archer-GX90_1_normal_1602324103863f_1783994548223_no_bg.png · GX90_normal_1606963505840o_1783994548224_no_bg.png · GX90-2_normal_1606963495974u_1783994548224_no_bg.png · xiaomi-mijia-router-wifi-6-tri-band-high-speed-for-gamers-24gh_1783994548224_no_bg.png · xiaomi-xiaomi-mi-router-ax9000_1783994548225_no_bg.png
          </div>
        </div>

        <div className="admin-field">
          <label>Specs</label>
          <div className="admin-specs-list">
            {form.specs.map((s, i) => (
              <div key={i} className="admin-spec-row">
                <input value={s.label} onChange={e => setSpec(i, 'label', e.target.value)} placeholder="WiFi Standard" />
                <input value={s.value} onChange={e => setSpec(i, 'value', e.target.value)} placeholder="WiFi 6 (802.11ax)" />
                <button type="button" className="admin-btn-sm admin-btn-danger" onClick={() => removeSpec(i)}>×</button>
              </div>
            ))}
          </div>
          <button type="button" className="admin-btn-secondary" onClick={addSpec} style={{ marginTop: 8 }}>+ Add Spec</button>
        </div>

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn-primary" disabled={saving}>
            {saving ? 'Saving...' : isNew ? 'Create Product' : 'Save Changes'}
          </button>
          <button type="button" className="admin-btn-secondary" onClick={() => navigate('/admin/products')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
