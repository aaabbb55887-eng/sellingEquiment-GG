import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'wouter';

interface Option { id: number; label: string; priceDelta: number; isDefault: boolean; description: string | null; sortOrder: number; }
interface OptionGroup { id: number; name: string; type: string; sortOrder: number; options?: Option[]; }
interface Product { id: number; name: string; }

export function AdminOptions() {
  const params = useParams<{ id: string }>();
  const productId = parseInt(params.id);
  const [product, setProduct] = useState<Product | null>(null);
  const [groups, setGroups] = useState<OptionGroup[]>([]);
  const [, navigate] = useLocation();

  // New group form
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupType, setNewGroupType] = useState('radio');

  const load = async () => {
    const [p, g] = await Promise.all([
      fetch(`/api/admin/products/${productId}`).then(r => r.json()),
      fetch(`/api/admin/option-groups?productId=${productId}`).then(r => r.json()),
    ]);
    setProduct(p);
    const withOptions = await Promise.all(
      g.map(async (group: OptionGroup) => {
        const opts = await fetch(`/api/admin/options?groupId=${group.id}`).then(r => r.json());
        return { ...group, options: opts };
      })
    );
    setGroups(withOptions);
  };

  useEffect(() => { load(); }, [productId]);

  const addGroup = async () => {
    if (!newGroupName.trim()) return;
    await fetch('/api/admin/option-groups', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, name: newGroupName, type: newGroupType, sortOrder: groups.length }),
    });
    setNewGroupName(''); setNewGroupType('radio');
    load();
  };

  const deleteGroup = async (id: number) => {
    if (!confirm('Delete this option group and all its options?')) return;
    await fetch(`/api/admin/option-groups/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1 className="admin-title">Options — {product?.name}</h1>
        <button className="admin-btn-secondary" onClick={() => navigate('/admin/products')}>← Products</button>
      </div>

      <div className="admin-section">
        <h2 className="admin-section-title">Add Option Group</h2>
        <div className="admin-inline-form">
          <input value={newGroupName} onChange={e => setNewGroupName(e.target.value)} placeholder="e.g. Firmware, Warranty, Accessories" />
          <select value={newGroupType} onChange={e => setNewGroupType(e.target.value)}>
            <option value="radio">Radio (pick one)</option>
            <option value="select">Dropdown</option>
          </select>
          <button className="admin-btn-primary" onClick={addGroup}>Add Group</button>
        </div>
      </div>

      {groups.map(group => (
        <OptionGroupSection key={group.id} group={group} onRefresh={load} onDeleteGroup={deleteGroup} />
      ))}
    </div>
  );
}

function OptionGroupSection({ group, onRefresh, onDeleteGroup }: {
  group: OptionGroup & { options?: Option[] };
  onRefresh: () => void;
  onDeleteGroup: (id: number) => void;
}) {
  const [editName, setEditName] = useState(group.name);
  const [editType, setEditType] = useState(group.type);
  const [editing, setEditing] = useState(false);

  // New option form
  const [newLabel, setNewLabel] = useState('');
  const [newPrice, setNewPrice] = useState('0');
  const [newDesc, setNewDesc] = useState('');
  const [newDefault, setNewDefault] = useState(false);

  const saveGroup = async () => {
    await fetch(`/api/admin/option-groups/${group.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editName, type: editType, sortOrder: group.sortOrder }),
    });
    setEditing(false); onRefresh();
  };

  const addOption = async () => {
    if (!newLabel.trim()) return;
    await fetch('/api/admin/options', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groupId: group.id, label: newLabel, priceDelta: parseFloat(newPrice) || 0, isDefault: newDefault, description: newDesc || null, sortOrder: (group.options?.length || 0) }),
    });
    setNewLabel(''); setNewPrice('0'); setNewDesc(''); setNewDefault(false);
    onRefresh();
  };

  const deleteOption = async (id: number) => {
    await fetch(`/api/admin/options/${id}`, { method: 'DELETE' });
    onRefresh();
  };

  return (
    <div className="admin-option-group">
      <div className="admin-option-group-header">
        {editing ? (
          <div className="admin-inline-form">
            <input value={editName} onChange={e => setEditName(e.target.value)} />
            <select value={editType} onChange={e => setEditType(e.target.value)}>
              <option value="radio">Radio</option>
              <option value="select">Dropdown</option>
            </select>
            <button className="admin-btn-primary" onClick={saveGroup}>Save</button>
            <button className="admin-btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        ) : (
          <>
            <div>
              <span className="admin-group-name">{group.name}</span>
              <span className="admin-badge" style={{ marginLeft: 8 }}>{group.type}</span>
            </div>
            <div className="admin-actions">
              <button className="admin-btn-sm" onClick={() => setEditing(true)}>Edit</button>
              <button className="admin-btn-sm admin-btn-danger" onClick={() => onDeleteGroup(group.id)}>Delete Group</button>
            </div>
          </>
        )}
      </div>

      <div className="admin-options-table">
        {group.options?.map(opt => (
          <OptionRow key={opt.id} opt={opt} onDelete={() => deleteOption(opt.id)} onRefresh={onRefresh} />
        ))}
      </div>

      <div className="admin-add-option">
        <span className="admin-hint">Add option:</span>
        <input value={newLabel} onChange={e => setNewLabel(e.target.value)} placeholder="Label" />
        <input type="number" step="0.01" value={newPrice} onChange={e => setNewPrice(e.target.value)} placeholder="Price delta" style={{ width: 100 }} />
        <input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Description (optional)" />
        <label><input type="checkbox" checked={newDefault} onChange={e => setNewDefault(e.target.checked)} /> Default</label>
        <button className="admin-btn-primary" onClick={addOption}>Add</button>
      </div>
    </div>
  );
}

function OptionRow({ opt, onDelete, onRefresh }: { opt: Option; onDelete: () => void; onRefresh: () => void; }) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(opt.label);
  const [price, setPrice] = useState(String(opt.priceDelta));
  const [desc, setDesc] = useState(opt.description || '');
  const [isDefault, setIsDefault] = useState(opt.isDefault);

  const save = async () => {
    await fetch(`/api/admin/options/${opt.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label, priceDelta: parseFloat(price) || 0, isDefault, description: desc || null, sortOrder: opt.sortOrder }),
    });
    setEditing(false); onRefresh();
  };

  if (editing) {
    return (
      <div className="admin-option-row admin-option-row-edit">
        <input value={label} onChange={e => setLabel(e.target.value)} />
        <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} style={{ width: 90 }} />
        <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Description" />
        <label><input type="checkbox" checked={isDefault} onChange={e => setIsDefault(e.target.checked)} /> Default</label>
        <button className="admin-btn-sm admin-btn-primary" onClick={save}>Save</button>
        <button className="admin-btn-sm" onClick={() => setEditing(false)}>Cancel</button>
      </div>
    );
  }

  return (
    <div className="admin-option-row">
      <span className="admin-opt-label">{opt.label}</span>
      {opt.priceDelta !== 0 && <span className="admin-opt-price">{opt.priceDelta > 0 ? '+' : ''}${opt.priceDelta.toFixed(2)}</span>}
      {opt.isDefault && <span className="admin-badge admin-badge-green">Default</span>}
      {opt.description && <span className="admin-opt-desc">{opt.description}</span>}
      <div className="admin-actions" style={{ marginLeft: 'auto' }}>
        <button className="admin-btn-sm" onClick={() => setEditing(true)}>Edit</button>
        <button className="admin-btn-sm admin-btn-danger" onClick={onDelete}>×</button>
      </div>
    </div>
  );
}
