import { useEffect, useRef, useState } from 'react';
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
  images: string[];
  badge: string;
  featured: boolean;
  rating: string;
  reviewCount: string;
  specs: Spec[];
}

const empty: FormState = {
  name: '', slug: '', basePrice: '', category: '', shortDescription: '',
  description: '', images: [], badge: '', featured: false, rating: '4.5',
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
  const [imageLink, setImageLink] = useState('');
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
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
            images: Array.isArray(p.images) ? p.images : [],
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
        const newImages = Array.isArray(d.images) ? d.images.filter((img: string) => !f.images.includes(img)) : [];
        return {
          ...f,
          name: d.name || f.name,
          slug: f.slug || (d.name ? slugify(d.name) : f.slug),
          shortDescription: d.shortDescription || f.shortDescription,
          description: d.description || f.description,
          basePrice: d.basePrice != null ? String(d.basePrice) : f.basePrice,
          images: [...newImages, ...f.images],
        };
      });
      setImportNotice('Pulled the name, description, price and photo from that page — double-check everything below before saving.');
    } catch {
      setImportError('Could not reach that URL. Check the link and try again.');
    } finally {
      setImporting(false);
    }
  };

  const addImageLink = () => {
    const url = imageLink.trim();
    if (!url) return;
    setImageError('');
    if (!/^https?:\/\//i.test(url)) {
      setImageError('Paste a full image link starting with http:// or https://');
      return;
    }
    if (form.images.includes(url)) { setImageLink(''); return; }
    set('images', [...form.images, url]);
    setImageLink('');
  };

  const removeImage = (i: number) => set('images', form.images.filter((_, idx) => idx !== i));

  const makeMainImage = (i: number) => {
    if (i === 0) return;
    const next = [...form.images];
    const [img] = next.splice(i, 1);
    next.unshift(img);
    set('images', next);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true); setImageError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const r = await adminFetch('/api/admin/products/upload-image', { method: 'POST', body: fd });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setImageError(d.error || 'Upload failed');
        return;
      }
      set('images', [...form.images, d.path]);
    } catch {
      setImageError('Could not upload that image. Try again.');
    } finally {
      setUploading(false);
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
      images: form.images,
      badge: form.badge || null, featured: form.featured,
      rating: parseFloat(form.rating), reviewCount: parseInt(form.reviewCount),
      specs: form.specs.filter(s => s.label),
    };
    const url = isNew ? '/api/admin/products' : `/api/admin/products/${params.id}`;
    const method = isNew ? 'POST' : 'PUT';
    const r = await adminFetch(url, { method, body: JSON.stringify(body) });
    if (r.ok) {
      navigate('/products');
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
        <button className="admin-btn-secondary" onClick={() => navigate('/products')}>← Back</button>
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
          <label>Images</label>

          {form.images.length > 0 && (
            <div className="admin-image-grid">
              {form.images.map((src, i) => (
                <div key={i} className={`admin-image-thumb${i === 0 ? ' is-main' : ''}`}>
                  <img src={src} alt={`Product image ${i + 1}`} onError={e => { (e.target as HTMLImageElement).style.opacity = '0.25'; }} />
                  {i === 0 ? (
                    <span className="admin-image-main-badge">Main</span>
                  ) : (
                    <button type="button" className="admin-image-set-main" onClick={() => makeMainImage(i)}>Set as main</button>
                  )}
                  <button type="button" className="admin-image-remove" onClick={() => removeImage(i)} aria-label="Remove image">×</button>
                </div>
              ))}
            </div>
          )}

          <div className="admin-image-add-row">
            <input
              value={imageLink}
              onChange={e => setImageLink(e.target.value)}
              placeholder="Paste an image link (e.g. copied from Google Images)"
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addImageLink(); } }}
            />
            <button type="button" className="admin-btn-secondary" onClick={addImageLink} disabled={!imageLink.trim()}>
              Add Link
            </button>
            <button type="button" className="admin-btn-secondary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              {uploading ? 'Uploading…' : '+ Add Image'}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
          </div>
          {imageError && <div className="admin-error" style={{ marginTop: 8 }}>{imageError}</div>}
          <div className="admin-hint">
            Add photos by pasting a link (right-click → "Copy image address" on Google Images) or uploading a file. Backgrounds are removed automatically on upload. The "Main" photo is the one shown at the top of the product page — click "Set as main" on any other photo to swap it in.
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
          <button type="button" className="admin-btn-secondary" onClick={() => navigate('/products')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
