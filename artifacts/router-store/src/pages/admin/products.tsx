import { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';

interface Product {
  id: number;
  name: string;
  slug: string;
  basePrice: number;
  category: string;
  featured: boolean;
  badge: string | null;
  rating: number;
  reviewCount: number;
  images: string[];
}

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [, navigate] = useLocation();

  const load = () => {
    setLoading(true);
    fetch('/api/admin/products').then(r => r.json()).then(data => {
      setProducts(data);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const deleteProduct = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1 className="admin-title">Products</h1>
        <Link href="/admin/products/new">
          <button className="admin-btn-primary">+ Add Product</button>
        </Link>
      </div>

      {loading ? (
        <div className="admin-loading">Loading...</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Badge</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>
                    <div className="admin-thumb">
                      {p.images?.[0] && (
                        <img
                          src={`/attached_assets/${p.images[0]}`}
                          alt={p.name}
                          style={{ width: 56, height: 56, objectFit: 'contain', background: 'transparent' }}
                        />
                      )}
                    </div>
                  </td>
                  <td className="admin-td-name">{p.name}</td>
                  <td><span className="admin-badge">{p.category}</span></td>
                  <td className="admin-td-price">${p.basePrice.toFixed(2)}</td>
                  <td>{p.badge ? <span className="admin-badge admin-badge-accent">{p.badge}</span> : '—'}</td>
                  <td>{p.featured ? <span className="admin-badge admin-badge-green">YES</span> : '—'}</td>
                  <td>
                    <div className="admin-actions">
                      <Link href={`/admin/products/${p.id}/edit`}>
                        <button className="admin-btn-sm">Edit</button>
                      </Link>
                      <Link href={`/admin/products/${p.id}/options`}>
                        <button className="admin-btn-sm">Options</button>
                      </Link>
                      <button className="admin-btn-sm admin-btn-danger" onClick={() => deleteProduct(p.id, p.name)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
