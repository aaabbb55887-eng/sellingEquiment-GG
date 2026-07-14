import { useEffect, useRef, useState } from 'react';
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
  heroBgType: 'none' | 'image' | 'video';
  heroBgImageUrl: string;
  heroBgVideoUrl: string;
  heroProductImageUrl: string;
  heroProductImageX: string;
  heroProductImageY: string;
  heroProductImageZoom: string;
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
  heroBgType: 'none',
  heroBgImageUrl: '',
  heroBgVideoUrl: '',
  heroProductImageUrl: '',
  heroProductImageX: '50',
  heroProductImageY: '50',
  heroProductImageZoom: '100',
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function AdminSettings() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [products, setProducts] = useState<{ id: number; name: string }[]>([]);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [bgError, setBgError] = useState('');
  const videoInputRef = useRef<HTMLInputElement>(null);
  const bgImageInputRef = useRef<HTMLInputElement>(null);
  const [uploadingBgImage, setUploadingBgImage] = useState(false);
  const [uploadingProductImage, setUploadingProductImage] = useState(false);
  const [productImageLink, setProductImageLink] = useState('');
  const [productImageError, setProductImageError] = useState('');
  const productImageInputRef = useRef<HTMLInputElement>(null);
  const dragBoxRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    adminFetch('/api/admin/settings').then(r => r.json()).then(s => setSettings(s => ({ ...defaults, ...s }))).catch(() => {});
    adminFetch('/api/admin/products').then(r => r.json()).then(p => setProducts(p)).catch(() => {});
  }, []);

  const set = (k: keyof Settings, v: string) => setSettings(s => ({ ...s, [k]: v }));

  const handleBgImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingBgImage(true); setBgError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const r = await adminFetch('/api/admin/settings/upload-image', { method: 'POST', body: fd });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setBgError(d.error || 'Upload failed'); return; }
      set('heroBgImageUrl', d.path);
    } catch {
      setBgError('Could not upload that image. Try again.');
    } finally {
      setUploadingBgImage(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingVideo(true); setBgError('');
    try {
      const fd = new FormData();
      fd.append('video', file);
      const r = await adminFetch('/api/admin/settings/upload-video', { method: 'POST', body: fd });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setBgError(d.error || 'Upload failed');
        return;
      }
      set('heroBgVideoUrl', d.path);
    } catch {
      setBgError('Could not upload that video. Try again.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingProductImage(true); setProductImageError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const r = await adminFetch('/api/admin/products/upload-image', { method: 'POST', body: fd });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setProductImageError(d.error || 'Upload failed');
        return;
      }
      setSettings(s => ({ ...s, heroProductImageUrl: d.path, heroProductImageX: '50', heroProductImageY: '50', heroProductImageZoom: '100' }));
    } catch {
      setProductImageError('Could not upload that image. Try again.');
    } finally {
      setUploadingProductImage(false);
    }
  };

  const addProductImageLink = () => {
    const url = productImageLink.trim();
    if (!url) return;
    setProductImageError('');
    if (!/^https?:\/\//i.test(url)) {
      setProductImageError('Paste a full image link starting with http:// or https://');
      return;
    }
    setSettings(s => ({ ...s, heroProductImageUrl: url, heroProductImageX: '50', heroProductImageY: '50', heroProductImageZoom: '100' }));
    setProductImageLink('');
  };

  const removeProductImage = () => {
    setSettings(s => ({ ...s, heroProductImageUrl: '', heroProductImageX: '50', heroProductImageY: '50', heroProductImageZoom: '100' }));
  };

  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !dragBoxRef.current) return;
    const rect = dragBoxRef.current.getBoundingClientRect();
    const dxPct = (e.movementX / rect.width) * 100;
    const dyPct = (e.movementY / rect.height) * 100;
    setSettings(s => ({
      ...s,
      heroProductImageX: String(clamp(Number(s.heroProductImageX) + dxPct, 0, 100)),
      heroProductImageY: String(clamp(Number(s.heroProductImageY) + dyPct, 0, 100)),
    }));
  };
  const onDragEnd = () => { draggingRef.current = false; };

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
          <h2 className="admin-section-title">Hero Background</h2>
          <p className="admin-hint" style={{ marginBottom: 16 }}>
            Show a full-bleed image or looping video behind the homepage hero. Pick one below, or leave it off for the plain background.
          </p>

          <div className="admin-field">
            <div className="admin-bg-type-row">
              <label className="admin-bg-type-option">
                <input type="radio" name="heroBgType" checked={settings.heroBgType === 'none'} onChange={() => set('heroBgType', 'none')} />
                None
              </label>
              <label className="admin-bg-type-option">
                <input type="radio" name="heroBgType" checked={settings.heroBgType === 'image'} onChange={() => set('heroBgType', 'image')} />
                Image
              </label>
              <label className="admin-bg-type-option">
                <input type="radio" name="heroBgType" checked={settings.heroBgType === 'video'} onChange={() => set('heroBgType', 'video')} />
                Video
              </label>
            </div>
          </div>

          {settings.heroBgType === 'image' && (
            <div className="admin-field">
              <label>Background Image</label>
              <div className="admin-image-add-row">
                <input
                  value={settings.heroBgImageUrl}
                  onChange={e => set('heroBgImageUrl', e.target.value)}
                  placeholder="Paste an image link — ideally 4K / 3840×2160"
                />
                <button type="button" className="admin-btn-secondary" onClick={() => bgImageInputRef.current?.click()} disabled={uploadingBgImage}>
                  {uploadingBgImage ? 'Uploading…' : '+ Upload Image'}
                </button>
                <input ref={bgImageInputRef} type="file" accept="image/*" onChange={handleBgImageUpload} style={{ display: 'none' }} />
              </div>
              {bgError && <div className="admin-error" style={{ marginTop: 8 }}>{bgError}</div>}
              {settings.heroBgImageUrl && (
                <div className="admin-bg-preview">
                  <img src={settings.heroBgImageUrl} alt="Background preview" onError={e => { (e.target as HTMLImageElement).style.opacity = '0.25'; }} />
                  <button type="button" className="admin-btn-secondary" style={{ marginTop: 8 }} onClick={() => { set('heroBgImageUrl', ''); setBgError(''); }}>
                    Remove Image
                  </button>
                </div>
              )}
            </div>
          )}

          {settings.heroBgType === 'video' && (
            <div className="admin-field">
              <label>Background Video</label>
              <div className="admin-image-add-row">
                <button type="button" className="admin-btn-secondary" onClick={() => videoInputRef.current?.click()} disabled={uploadingVideo}>
                  {uploadingVideo ? 'Uploading…' : settings.heroBgVideoUrl ? 'Replace Video' : 'Upload Video'}
                </button>
                <input ref={videoInputRef} type="file" accept="video/*" onChange={handleVideoUpload} style={{ display: 'none' }} />
              </div>
              {bgError && <div className="admin-error" style={{ marginTop: 8 }}>{bgError}</div>}
              {settings.heroBgVideoUrl && (
                <div className="admin-bg-preview">
                  <video src={settings.heroBgVideoUrl} autoPlay muted loop playsInline />
                </div>
              )}
              <div className="admin-hint">
                Best results: a short 5-10 second looping clip, 4K, MP4 format, muted (it always plays muted on the site).
              </div>
            </div>
          )}
        </div>

        <div className="admin-settings-section">
          <h2 className="admin-section-title">Hero Product Image</h2>
          <p className="admin-hint" style={{ marginBottom: 16 }}>
            Pin a specific product photo in the hero and drag it to frame the shot, then zoom in or out. Leave empty to keep auto-rotating through your featured products.
          </p>

          <div className="admin-field">
            <div className="admin-image-add-row">
              <input
                value={productImageLink}
                onChange={e => setProductImageLink(e.target.value)}
                placeholder="Paste an image link (e.g. copied from Google Images)"
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addProductImageLink(); } }}
              />
              <button type="button" className="admin-btn-secondary" onClick={addProductImageLink} disabled={!productImageLink.trim()}>
                Add Link
              </button>
              <button type="button" className="admin-btn-secondary" onClick={() => productImageInputRef.current?.click()} disabled={uploadingProductImage}>
                {uploadingProductImage ? 'Uploading…' : '+ Upload Image'}
              </button>
              <input ref={productImageInputRef} type="file" accept="image/*" onChange={handleProductImageUpload} style={{ display: 'none' }} />
            </div>
            {productImageError && <div className="admin-error" style={{ marginTop: 8 }}>{productImageError}</div>}

            {settings.heroProductImageUrl && (
              <>
                <div className="admin-drag-frame-wrap">
                  <div
                    ref={dragBoxRef}
                    className="admin-drag-frame"
                    onPointerDown={onDragStart}
                    onPointerMove={onDragMove}
                    onPointerUp={onDragEnd}
                    onPointerLeave={onDragEnd}
                  >
                    <img
                      src={settings.heroProductImageUrl}
                      alt="Hero product preview"
                      draggable={false}
                      style={{
                        transform: `scale(${Number(settings.heroProductImageZoom) / 100}) translate(${Number(settings.heroProductImageX) - 50}%, ${Number(settings.heroProductImageY) - 50}%)`,
                      }}
                    />
                    <div className="admin-drag-hint">Drag to position</div>
                  </div>
                  <div className="admin-drag-controls">
                    <label className="admin-zoom-label">
                      Zoom
                      <input
                        type="range"
                        min={50}
                        max={250}
                        step={5}
                        value={settings.heroProductImageZoom}
                        onChange={e => set('heroProductImageZoom', e.target.value)}
                      />
                    </label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="admin-btn-secondary" onClick={() => setSettings(s => ({ ...s, heroProductImageX: '50', heroProductImageY: '50', heroProductImageZoom: '100' }))}>
                        Reset
                      </button>
                      <button type="button" className="admin-btn-secondary" onClick={removeProductImage}>
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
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
